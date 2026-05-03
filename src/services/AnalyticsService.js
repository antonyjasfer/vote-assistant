/**
 * @fileoverview Unified analytics service that dispatches events to both
 * Google Analytics 4 (gtag.js) and Firebase Analytics simultaneously.
 * Provides a single tracking interface for the entire application.
 *
 * @module services/AnalyticsService
 * @author VOTE Team
 * @version 1.0.0
 */

import { ANALYTICS_EVENTS } from '../constants/index.js';

// =============================================================================
// ANALYTICS SERVICE
// =============================================================================

/**
 * Unified analytics layer that sends events to GA4 (gtag) and Firebase Analytics.
 * Ensures consistent event naming and parameter structure across both platforms.
 *
 * @class
 * @example
 * const analytics = new AnalyticsService(firebaseService);
 * analytics.track(ANALYTICS_EVENTS.PHASE_VIEWED, { phase: 'Registration' });
 */
class AnalyticsService {
  /**
   * Creates a new AnalyticsService instance.
   *
   * @param {import('./FirebaseService.js').default} [firebaseService] - Firebase service instance
   */
  constructor(firebaseService) {
    /** @private @type {Object|null} */
    this._firebase = firebaseService || null;
  }

  /**
   * Tracks an event to both GA4 and Firebase Analytics.
   *
   * @param {string} eventName - Event name from ANALYTICS_EVENTS
   * @param {Object} [params={}] - Event parameters
   *
   * @example
   * analytics.track(ANALYTICS_EVENTS.QUIZ_ANSWERED, {
   *   question_id: 'q1',
   *   is_correct: true,
   *   phase: 'VOTER_REGISTRATION',
   * });
   */
  track(eventName, params = {}) {
    const enrichedParams = {
      ...params,
      timestamp: Date.now(),
      page_location: typeof window !== 'undefined' ? window.location.href : '',
    };

    // GA4 (gtag.js)
    this._trackGA4(eventName, enrichedParams);

    // Firebase Analytics
    this._trackFirebase(eventName, enrichedParams);
  }

  /**
   * Tracks a page view event.
   *
   * @param {string} pageTitle - The page title
   */
  trackPageView(pageTitle) {
    this.track(ANALYTICS_EVENTS.PAGE_VIEW, {
      page_title: pageTitle,
    });
  }

  /**
   * Tracks when a user views an election phase.
   *
   * @param {string} phaseName - Name of the phase viewed
   * @param {number} phaseIndex - Zero-based index of the phase
   */
  trackPhaseViewed(phaseName, phaseIndex) {
    this.track(ANALYTICS_EVENTS.PHASE_VIEWED, {
      phase_name: phaseName,
      phase_index: phaseIndex,
    });
  }

  /**
   * Tracks a checklist item toggle.
   *
   * @param {string} itemId - Checklist item ID
   * @param {boolean} completed - New completion status
   * @param {string} category - Item category
   */
  trackChecklistToggle(itemId, completed, category) {
    this.track(ANALYTICS_EVENTS.CHECKLIST_TOGGLED, {
      item_id: itemId,
      completed,
      category,
    });
  }

  /**
   * Tracks a quiz answer.
   *
   * @param {string} questionId - Question ID
   * @param {boolean} isCorrect - Whether the answer was correct
   * @param {string} difficulty - Question difficulty level
   */
  trackQuizAnswer(questionId, isCorrect, difficulty) {
    this.track(ANALYTICS_EVENTS.QUIZ_ANSWERED, {
      question_id: questionId,
      is_correct: isCorrect,
      difficulty,
    });
  }

  /**
   * Tracks an AI Guide question.
   *
   * @param {string} messageType - Category of the question
   * @param {boolean} isMock - Whether mock mode was used
   */
  trackAiQuestion(messageType, isMock) {
    this.track(ANALYTICS_EVENTS.AI_QUESTION_ASKED, {
      message_type: messageType,
      is_mock: isMock,
    });
  }

  /**
   * Tracks a language change.
   *
   * @param {string} fromLang - Previous language code
   * @param {string} toLang - New language code
   */
  trackLanguageChange(fromLang, toLang) {
    this.track(ANALYTICS_EVENTS.LANGUAGE_CHANGED, {
      from_language: fromLang,
      to_language: toLang,
    });
  }

  /**
   * Tracks an error occurrence.
   *
   * @param {string} errorMessage - Error message
   * @param {string} errorSource - Component or module that triggered the error
   */
  trackError(errorMessage, errorSource) {
    this.track(ANALYTICS_EVENTS.ERROR_OCCURRED, {
      error_message: errorMessage,
      error_source: errorSource,
    });
  }

  /**
   * Sends an event to Google Analytics 4 via gtag.
   *
   * @private
   * @param {string} eventName - Event name
   * @param {Object} params - Event parameters
   */
  _trackGA4(eventName, params) {
    try {
      if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
        window.gtag('event', eventName, params);
      }
    } catch (_error) {
      // Silently fail — analytics should never break the app
    }
  }

  /**
   * Sends an event to Firebase Analytics.
   *
   * @private
   * @param {string} eventName - Event name
   * @param {Object} params - Event parameters
   */
  _trackFirebase(eventName, params) {
    try {
      if (this._firebase) {
        this._firebase.trackEvent(eventName, params);
      }
    } catch (_error) {
      // Silently fail
    }
  }
}

export default AnalyticsService;
