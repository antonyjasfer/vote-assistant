/**
 * @fileoverview App.jsx — Main orchestrator component for the VOTE assistant.
 * Initializes ElectionEngine, services, and wires all components together.
 * Manages global state and analytics event dispatch.
 *
 * Architecture:
 *   App.jsx (orchestrator)
 *     ├── ElectionTimeline     (phase navigation)
 *     ├── ProcessSteps         (phase details + TTS)
 *     ├── Section49AGuide      (impersonation protection)
 *     ├── CvigilReporter       (violation reporting)
 *     ├── VoterChecklist       (readiness tracking)
 *     ├── QuizGame             (gamification)
 *     ├── AiGuide              (Gemini chatbot)
 *     ├── GoogleMapsEmbed      (polling station map)
 *     ├── CalendarReminder     (Google Calendar integration)
 *     ├── LanguageSelector     (i18n toggle)
 *     ├── TextToSpeech         (voice accessibility)
 *     ├── KeyboardShortcuts    (keyboard navigation)
 *     └── ErrorBoundary        (crash recovery)
 *
 * @module App
 * @author VOTE Team
 * @version 2.0.0
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import './App.css';

// Engine
import ElectionEngine from './engine/ElectionEngine.js';

// Services
import GeminiService from './services/GeminiService.js';
import FirebaseService from './services/FirebaseService.js';
import AnalyticsService from './services/AnalyticsService.js';
import CalendarService from './services/CalendarService.js';

// Hooks
import { useElectionPhase } from './hooks/useElectionPhase.js';

// Components
import ErrorBoundary from './components/ErrorBoundary.jsx';
import ElectionTimeline from './components/ElectionTimeline.jsx';
import ProcessSteps from './components/ProcessSteps.jsx';
import AiGuide from './components/AiGuide.jsx';
import VoterChecklist from './components/VoterChecklist.jsx';
import QuizGame from './components/QuizGame.jsx';
import GoogleMapsEmbed from './components/GoogleMapsEmbed.jsx';
import CalendarReminder from './components/CalendarReminder.jsx';
import LanguageSelector from './components/LanguageSelector.jsx';
import Section49AGuide from './components/Section49AGuide.jsx';
import CvigilReporter from './components/CvigilReporter.jsx';
import TextToSpeech from './components/TextToSpeech.jsx';
import KeyboardShortcuts from './components/KeyboardShortcuts.jsx';

// Constants
import { ELECTION_TYPES, ANALYTICS_EVENTS, ELECTION_STATS } from './constants/index.js';
import { formatNumber, formatPercentage } from './utils/formatters.js';

// =============================================================================
// SINGLETON SERVICE INSTANCES
// =============================================================================

/** @type {ElectionEngine} */
const engine = new ElectionEngine(ELECTION_TYPES.LOK_SABHA);

/** @type {GeminiService} */
const geminiService = new GeminiService();

/** @type {FirebaseService} */
const firebaseService = new FirebaseService();

/** @type {AnalyticsService} */
const analyticsService = new AnalyticsService(firebaseService);

/** @type {CalendarService} */
const calendarService = new CalendarService();

// =============================================================================
// APP COMPONENT
// =============================================================================

/**
 * Main application component.
 * Orchestrates all sub-components and manages global state.
 *
 * @returns {JSX.Element} The complete VOTE assistant application
 */
function App() {
  // --- State Management via Custom Hook ---
  const { state, advance, previous, goTo, refresh, canAdvance, canGoBack } =
    useElectionPhase(engine);

  // --- Local State ---
  const [locale, setLocale] = useState('en');
  const [activeTab, setActiveTab] = useState('steps'); // 'steps' | 'quiz' | 'section49a' | 'cvigil'

  // --- Firebase Initialization (mount only — services are module-level singletons) ---
  const initFirebase = useCallback(() => {
    firebaseService.initialize().then(() => {
      analyticsService.track(ANALYTICS_EVENTS.APP_LOADED, {
        election_type: state.electionType,
      });
    });
  }, [state.electionType]);

  useEffect(() => {
    initFirebase();
  }, [initFirebase]);

  // ==========================================================================
  // EVENT HANDLERS
  // ==========================================================================

  /**
   * Handles phase navigation from the timeline.
   *
   * @param {string} phaseId - Phase to navigate to
   */
  const handlePhaseClick = useCallback(
    (phaseId) => {
      goTo(phaseId);
      analyticsService.trackPhaseViewed(phaseId, state.phaseIndex);
    },
    [goTo, state.phaseIndex]
  );

  /**
   * Handles advancing to the next phase.
   */
  const handleAdvance = useCallback(() => {
    const newState = advance();
    analyticsService.track(ANALYTICS_EVENTS.PHASE_ADVANCED, {
      phase_name: newState.currentPhase,
      phase_index: newState.phaseIndex,
    });
  }, [advance]);

  /**
   * Handles going to the previous phase.
   */
  const handlePrevious = useCallback(() => {
    previous();
  }, [previous]);

  /**
   * Handles toggling a checklist item.
   *
   * @param {string} itemId - Checklist item ID
   */
  const handleChecklistToggle = useCallback(
    (itemId) => {
      engine.toggleChecklistItem(itemId);
      refresh();
      const item = state.checklist.find((i) => i.id === itemId);
      analyticsService.trackChecklistToggle(itemId, !item?.completed, item?.category || '');
    },
    [refresh, state.checklist]
  );

  /**
   * Handles quiz answer tracking.
   *
   * @param {string} questionId - Question ID
   * @param {boolean} isCorrect - Whether the answer was correct
   * @param {string} difficulty - Question difficulty
   */
  const handleQuizAnswer = useCallback((questionId, isCorrect, difficulty) => {
    analyticsService.trackQuizAnswer(questionId, isCorrect, difficulty);
  }, []);

  /**
   * Handles AI chat message tracking.
   *
   * @param {string} message - User's message
   * @param {boolean} isMock - Whether mock mode was used
   */
  const handleMessageSent = useCallback((message, isMock) => {
    analyticsService.trackAiQuestion('general', isMock);
  }, []);

  /**
   * Handles language change.
   *
   * @param {string} newLang - New language code
   */
  const handleLanguageChange = useCallback(
    (newLang) => {
      const oldLang = locale;
      setLocale(newLang);
      engine.setLocale(newLang);

      // Update HTML lang attribute
      document.documentElement.lang = newLang;

      analyticsService.trackLanguageChange(oldLang, newLang);
    },
    [locale]
  );

  /**
   * Handles calendar reminder tracking.
   *
   * @param {string} type - Type of reminder ('registration', 'polling_day', 'results')
   */
  const handleReminderAdded = useCallback((type) => {
    analyticsService.track(ANALYTICS_EVENTS.CALENDAR_REMINDER_ADDED, {
      reminder_type: type,
    });
  }, []);

  /**
   * Handles Section 49A step interaction tracking.
   *
   * @param {number} stepIndex - Step index
   * @param {string} stepId - Step identifier
   */
  const handleSection49AStep = useCallback((stepIndex, stepId) => {
    analyticsService.track('section49a_step_viewed', {
      step_index: stepIndex,
      step_id: stepId,
    });
  }, []);

  /**
   * Handles cVIGIL violation type viewing.
   *
   * @param {string} violationId - Violation type ID
   * @param {string} violationTitle - Violation title
   */
  const handleViolationViewed = useCallback((violationId, violationTitle) => {
    analyticsService.track('cvigil_violation_viewed', {
      violation_id: violationId,
      violation_title: violationTitle,
    });
  }, []);

  // --- Derived values from state ---
  const { currentStep, timeline } = state;

  /**
   * Builds TTS text from the current step details.
   */
  const ttsText = useMemo(() => {
    if (!currentStep) return '';
    const parts = [
      `Phase ${state.phaseIndex + 1}: ${currentStep.name}.`,
      currentStep.description,
    ];
    if (currentStep.keyActivities?.length > 0) {
      parts.push('Key activities include: ' + currentStep.keyActivities.join('. ') + '.');
    }
    if (currentStep.requirements?.length > 0) {
      parts.push('What you should do: ' + currentStep.requirements.join('. ') + '.');
    }
    return parts.join(' ');
  }, [currentStep, state.phaseIndex]);

  // ==========================================================================
  // RENDER
  // ==========================================================================

  return (
    <ErrorBoundary>
      <div className="app-container">
        {/* ===== HEADER ===== */}
        <header className="app-header" role="banner">
          <div className="app-header__brand">
            <span className="app-header__logo" aria-hidden="true">🗳️</span>
            <div>
              <h1 className="app-header__title">VOTE</h1>
              <p className="app-header__subtitle">Election Process Education Assistant</p>
            </div>
          </div>

          <div className="app-header__controls">
            <KeyboardShortcuts
              onNextPhase={handleAdvance}
              onPrevPhase={handlePrevious}
              canAdvance={canAdvance}
              canGoBack={canGoBack}
            />
            <LanguageSelector
              currentLang={locale}
              onLanguageChange={handleLanguageChange}
            />
          </div>
        </header>

        {/* ===== HERO SECTION ===== */}
        <section className="hero" role="region" aria-label="Welcome banner">
          <div className="hero__content">
            <h2 className="hero__title">
              Your Guide to <span className="hero__accent">Indian Democracy</span>
            </h2>
            <p className="hero__description">
              Learn the complete election process — from voter registration to government formation — 
              powered by <strong>Google Gemini AI</strong>. Interactive timelines, quizzes, and instant answers.
            </p>
            <div className="hero__badges">
              <span className="hero__badge hero__badge--gold">🏛️ 7-Phase Timeline</span>
              <span className="hero__badge hero__badge--blue">🤖 AI-Powered</span>
              <span className="hero__badge hero__badge--green">🧠 33 Quiz Questions</span>
              <span className="hero__badge hero__badge--purple">♿ WCAG 2.1 AA</span>
            </div>
          </div>
        </section>

        {/* ===== MAIN CONTENT ===== */}
        <main id="main-content" className="app-main" role="main">
          {/* --- Election Timeline --- */}
          <ElectionTimeline
            phases={timeline}
            currentPhaseIndex={state.phaseIndex}
            onPhaseClick={handlePhaseClick}
          />

          {/* --- Stats Bar --- */}
          <div className="glass-card stats-bar" role="region" aria-label="Election statistics">
            <div className="stats-bar__item">
              <div className="stats-bar__value">{formatNumber(ELECTION_STATS.totalRegisteredVoters)}</div>
              <div className="stats-bar__label">Registered Voters</div>
            </div>
            <div className="stats-bar__item">
              <div className="stats-bar__value">{formatNumber(ELECTION_STATS.totalConstituencies)}</div>
              <div className="stats-bar__label">Constituencies</div>
            </div>
            <div className="stats-bar__item">
              <div className="stats-bar__value">{formatPercentage(ELECTION_STATS.averageTurnout2024)}</div>
              <div className="stats-bar__label">Avg. Turnout (2024)</div>
            </div>
            <div className="stats-bar__item">
              <div className="stats-bar__value">{formatNumber(ELECTION_STATS.totalPollingStations)}</div>
              <div className="stats-bar__label">Polling Stations</div>
            </div>
          </div>

          {/* --- Two Column Layout --- */}
          <div className="app-main__grid">
            {/* Left Column: Steps + Checklist + Quiz */}
            <div className="app-main__left">
              {/* Tab Switcher */}
              <div className="tab-bar" role="tablist" aria-label="Content sections">
                <button
                  className={`tab-bar__tab ${activeTab === 'steps' ? 'tab-bar__tab--active' : ''}`}
                  onClick={() => setActiveTab('steps')}
                  role="tab"
                  aria-selected={activeTab === 'steps'}
                  aria-controls="panel-steps"
                  id="tab-steps"
                >
                  📋 Phase Details
                </button>
                <button
                  className={`tab-bar__tab ${activeTab === 'quiz' ? 'tab-bar__tab--active' : ''}`}
                  onClick={() => setActiveTab('quiz')}
                  role="tab"
                  aria-selected={activeTab === 'quiz'}
                  aria-controls="panel-quiz"
                  id="tab-quiz"
                >
                  🧠 Quiz
                </button>
                <button
                  className={`tab-bar__tab ${activeTab === 'section49a' ? 'tab-bar__tab--active' : ''}`}
                  onClick={() => setActiveTab('section49a')}
                  role="tab"
                  aria-selected={activeTab === 'section49a'}
                  aria-controls="panel-section49a"
                  id="tab-section49a"
                >
                  ⚖️ Section 49A
                </button>
                <button
                  className={`tab-bar__tab ${activeTab === 'cvigil' ? 'tab-bar__tab--active' : ''}`}
                  onClick={() => setActiveTab('cvigil')}
                  role="tab"
                  aria-selected={activeTab === 'cvigil'}
                  aria-controls="panel-cvigil"
                  id="tab-cvigil"
                >
                  🛡️ Report Violations
                </button>
              </div>

              {/* Tab Panels */}
              {activeTab === 'steps' && (
                <div id="panel-steps" role="tabpanel" aria-labelledby="tab-steps">
                  <TextToSpeech
                    text={ttsText}
                    label="Listen to phase details"
                    lang={locale === 'hi' ? 'hi-IN' : 'en-IN'}
                  />
                  <ProcessSteps
                    step={currentStep}
                    phaseIndex={state.phaseIndex}
                    totalPhases={state.totalPhases}
                    canAdvance={canAdvance}
                    canGoBack={canGoBack}
                    onAdvance={handleAdvance}
                    onPrevious={handlePrevious}
                  />
                </div>
              )}

              {activeTab === 'quiz' && (
                <div id="panel-quiz" role="tabpanel" aria-labelledby="tab-quiz">
                  <QuizGame
                    engine={engine}
                    onAnswer={handleQuizAnswer}
                  />
                </div>
              )}

              {activeTab === 'section49a' && (
                <div id="panel-section49a" role="tabpanel" aria-labelledby="tab-section49a">
                  <Section49AGuide
                    onStepComplete={handleSection49AStep}
                  />
                </div>
              )}

              {activeTab === 'cvigil' && (
                <div id="panel-cvigil" role="tabpanel" aria-labelledby="tab-cvigil">
                  <CvigilReporter
                    onViolationViewed={handleViolationViewed}
                  />
                </div>
              )}

              {/* Voter Checklist */}
              <VoterChecklist
                checklist={state.checklist}
                readiness={state.voterReadiness}
                onToggle={handleChecklistToggle}
              />

              {/* Google Maps + Calendar in a row */}
              <div className="tools-grid">
                <GoogleMapsEmbed
                  query="Polling Station near me"
                  title="Find your nearest polling station"
                />
                <CalendarReminder
                  calendarService={calendarService}
                  onReminderAdded={handleReminderAdded}
                />
              </div>
            </div>

            {/* Right Column: AI Guide */}
            <div className="app-main__right">
              <AiGuide
                geminiService={geminiService}
                engineState={state}
                onMessageSent={handleMessageSent}
              />
            </div>
          </div>
        </main>

        {/* ===== FOOTER ===== */}
        <footer className="app-footer" role="contentinfo">
          <div className="app-footer__links">
            <a
              className="app-footer__link"
              href="https://eci.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Election Commission of India website (opens in new tab)"
            >
              ECI Official
            </a>
            <a
              className="app-footer__link"
              href="https://voters.eci.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="National Voters Service Portal (opens in new tab)"
            >
              Voter Portal
            </a>
            <a
              className="app-footer__link"
              href="https://results.eci.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="ECI Election Results (opens in new tab)"
            >
              Results
            </a>
            <span aria-hidden="true">·</span>
            <span>📞 ECI Helpline: 1950</span>
          </div>
          <p>
            Made with ❤️ for Indian Democracy · Powered by Google Gemini AI · Non-partisan · For educational purposes only
          </p>
        </footer>
      </div>
    </ErrorBoundary>
  );
}

export default App;
