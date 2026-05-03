/**
 * @fileoverview Section49AGuide — Interactive visual walkthrough for handling
 * voter impersonation under Section 49A of the Conduct of Elections Rules, 1961.
 * Provides step-by-step guidance with animated progression and legal references.
 *
 * @module components/Section49AGuide
 * @author VOTE Team
 * @version 1.0.0
 */

import { useState, useCallback, memo } from 'react';
import PropTypes from 'prop-types';

/**
 * Section 49A procedure steps with legal references.
 * @constant {Array<Object>}
 */
const SECTION_49A_STEPS = [
  {
    id: 'discover',
    title: 'Discover Impersonation',
    icon: '⚠️',
    description: 'You arrive at the polling station and the Presiding Officer informs you that a vote has already been cast against your name in the electoral roll.',
    action: 'Stay calm. Indian election law protects your right to vote even in this situation.',
    legalRef: 'Section 49A, Conduct of Elections Rules, 1961',
    color: 'var(--color-warning)',
  },
  {
    id: 'inform',
    title: 'Inform the Presiding Officer',
    icon: '🗣️',
    description: 'Immediately inform the Presiding Officer that your vote was cast by an impersonator. The PO is legally obligated to assist you.',
    action: 'Tell the Presiding Officer: "Someone has already voted using my identity. I want to exercise my right under Section 49A."',
    legalRef: 'Rule 49A(1) — Duty of Presiding Officer on impersonation',
    color: 'var(--color-info)',
  },
  {
    id: 'verify',
    title: 'Identity Verification',
    icon: '🪪',
    description: 'The Presiding Officer will verify your identity using your Voter ID (EPIC) or any of the 12 approved photo ID documents accepted by ECI.',
    action: 'Present your Voter ID card, Aadhaar, Passport, Driving License, or any ECI-approved photo ID.',
    legalRef: 'Rule 49A(2) — Verification of elector\'s identity',
    color: 'var(--color-accent)',
  },
  {
    id: 'form49aa',
    title: 'Fill Form 49AA Declaration',
    icon: '📝',
    description: 'You will be asked to sign Form 49AA — a declaration stating that someone else has cast your vote. This is a legal document confirming the impersonation.',
    action: 'Read Form 49AA carefully. Sign the declaration in the presence of the Presiding Officer.',
    legalRef: 'Form 49AA — Declaration by elector under Rule 49A',
    color: 'var(--color-success)',
  },
  {
    id: 'tender',
    title: 'Receive Tender Ballot Paper',
    icon: '🗳️',
    description: 'The Presiding Officer issues you a special Tender Ballot Paper. This is a regular paper ballot (not EVM) that you mark manually with your vote.',
    action: 'Mark your vote on the Tender Ballot Paper and place it in the sealed Tender Ballot envelope provided.',
    legalRef: 'Rule 49A(3) — Issuance of Tender Ballot Paper',
    color: 'var(--color-accent)',
  },
  {
    id: 'record',
    title: 'Entry in Tendered Votes List',
    icon: '📋',
    description: 'The Presiding Officer records your details in the Tendered Votes List. Your Tender Ballot is kept in a separate sealed envelope, preserved as evidence.',
    action: 'Ensure the PO records your serial number, name, and EPIC number in the Tendered Votes List.',
    legalRef: 'Rule 49A(4) — Recording of tendered vote',
    color: 'var(--color-info)',
  },
  {
    id: 'fir',
    title: 'File an FIR',
    icon: '🚨',
    description: 'Voter impersonation is a criminal offense under Section 171D of the Indian Penal Code (IPC). File a First Information Report (FIR) at the nearest police station.',
    action: 'Visit the nearest police station and file an FIR for voter impersonation. Also report through the cVIGIL app or call ECI Helpline 1950.',
    legalRef: 'Section 171D IPC — Personation at elections (imprisonment up to 1 year or fine or both)',
    color: 'var(--color-error)',
  },
];

/**
 * Interactive Section 49A walkthrough component.
 * Displays step-by-step impersonation handling with visual progression.
 *
 * @param {Object} props
 * @param {Function} [props.onStepComplete] - Callback when user completes a step
 */
function Section49AGuide({ onStepComplete }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [expandedSteps, setExpandedSteps] = useState(new Set([0]));

  /**
   * Toggles a step's expanded state.
   * @param {number} index - Step index
   */
  const toggleStep = useCallback((index) => {
    setExpandedSteps((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
    setCurrentStep(index);
    if (onStepComplete) {
      onStepComplete(index, SECTION_49A_STEPS[index].id);
    }
  }, [onStepComplete]);

  /**
   * Expands all steps at once.
   */
  const expandAll = useCallback(() => {
    setExpandedSteps(new Set(SECTION_49A_STEPS.map((_, i) => i)));
  }, []);

  return (
    <section className="glass-card glass-card--elevated" aria-labelledby="section49a-heading">
      <div className="glass-card__header">
        <span className="glass-card__icon" aria-hidden="true">⚖️</span>
        <h2 className="glass-card__title" id="section49a-heading">
          Section 49A — Proxied Vote Protection
        </h2>
      </div>

      <p className="section49a__intro">
        If someone has <strong>impersonated you and cast your vote</strong>, Indian election law
        provides a clear legal remedy. Follow these steps to exercise your right under
        <strong> Section 49A</strong> of the Conduct of Elections Rules, 1961.
      </p>

      {/* Progress indicator */}
      <div className="section49a__progress" role="progressbar" aria-valuenow={currentStep + 1} aria-valuemin={1} aria-valuemax={SECTION_49A_STEPS.length} aria-label={`Step ${currentStep + 1} of ${SECTION_49A_STEPS.length}`}>
        <div className="section49a__progress-bar">
          <div
            className="section49a__progress-fill"
            style={{ width: `${((currentStep + 1) / SECTION_49A_STEPS.length) * 100}%` }}
          />
        </div>
        <div className="section49a__progress-text">
          <span>Step {currentStep + 1} of {SECTION_49A_STEPS.length}</span>
          <button className="btn btn--ghost btn--sm" onClick={expandAll} aria-label="Expand all steps">
            Expand All
          </button>
        </div>
      </div>

      {/* Steps */}
      <div className="section49a__steps" role="list" aria-label="Section 49A procedure steps">
        {SECTION_49A_STEPS.map((step, index) => {
          const isExpanded = expandedSteps.has(index);
          const isCompleted = index < currentStep;
          const isCurrent = index === currentStep;

          return (
            <div
              key={step.id}
              className={`section49a__step ${isExpanded ? 'section49a__step--expanded' : ''} ${isCompleted ? 'section49a__step--completed' : ''} ${isCurrent ? 'section49a__step--current' : ''}`}
              role="listitem"
            >
              <button
                className="section49a__step-header"
                onClick={() => toggleStep(index)}
                aria-expanded={isExpanded}
                aria-controls={`step-content-${step.id}`}
                id={`step-header-${step.id}`}
              >
                <div className="section49a__step-indicator" style={{ borderColor: step.color }}>
                  <span aria-hidden="true">
                    {isCompleted ? '✓' : step.icon}
                  </span>
                </div>
                <div className="section49a__step-title-group">
                  <span className="section49a__step-number">Step {index + 1}</span>
                  <span className="section49a__step-title">{step.title}</span>
                </div>
                <span className="section49a__step-chevron" aria-hidden="true">
                  {isExpanded ? '▼' : '▶'}
                </span>
              </button>

              {isExpanded && (
                <div
                  className="section49a__step-content"
                  id={`step-content-${step.id}`}
                  role="region"
                  aria-labelledby={`step-header-${step.id}`}
                >
                  <p className="section49a__step-description">{step.description}</p>
                  <div className="section49a__step-action" style={{ borderLeftColor: step.color }}>
                    <strong>What to do:</strong> {step.action}
                  </div>
                  <div className="section49a__step-legal">
                    📖 <em>{step.legalRef}</em>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Emergency contacts */}
      <div className="section49a__emergency" role="note">
        <h3 className="section49a__emergency-title">📞 Emergency Contacts</h3>
        <div className="section49a__emergency-grid">
          <div className="section49a__emergency-item">
            <span className="section49a__emergency-label">ECI Helpline</span>
            <strong className="section49a__emergency-value">1950</strong>
          </div>
          <div className="section49a__emergency-item">
            <span className="section49a__emergency-label">cVIGIL App</span>
            <strong className="section49a__emergency-value">Download from Play Store / App Store</strong>
          </div>
          <div className="section49a__emergency-item">
            <span className="section49a__emergency-label">Police</span>
            <strong className="section49a__emergency-value">100</strong>
          </div>
          <div className="section49a__emergency-item">
            <span className="section49a__emergency-label">ECI Portal</span>
            <a href="https://eci.gov.in" target="_blank" rel="noopener noreferrer" className="section49a__emergency-link">
              eci.gov.in
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

Section49AGuide.propTypes = {
  /** Callback fired when user interacts with a step; receives (stepIndex, stepId) */
  onStepComplete: PropTypes.func,
};

const MemoizedSection49AGuide = memo(Section49AGuide);
MemoizedSection49AGuide.displayName = 'Section49AGuide';
export default MemoizedSection49AGuide;
