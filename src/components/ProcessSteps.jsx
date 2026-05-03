/**
 * @fileoverview ProcessSteps component — Displays detailed information about
 * the current election phase including activities, documents, and requirements.
 *
 * @module components/ProcessSteps
 */

import { memo } from 'react';
import PropTypes from 'prop-types';

/**
 * Displays the current election phase's step-by-step details.
 * Shows key activities, required documents, voter requirements, and ECI role.
 *
 * @param {Object} props
 * @param {Object} props.step - Current step details from ElectionEngine
 * @param {number} props.phaseIndex - Current phase index (0-based)
 * @param {number} props.totalPhases - Total number of phases
 * @param {boolean} props.canAdvance - Whether next phase is available
 * @param {boolean} props.canGoBack - Whether previous phase is available
 * @param {Function} props.onAdvance - Handler for next phase
 * @param {Function} props.onPrevious - Handler for previous phase
 */
function ProcessSteps({ step, phaseIndex, totalPhases, canAdvance, canGoBack, onAdvance, onPrevious }) {
  if (!step) return null;

  return (
    <section
      className="glass-card glass-card--elevated"
      aria-labelledby="steps-heading"
    >
      <div className="process-steps">
        {/* Header */}
        <div className="process-steps__header">
          <span className="process-steps__icon" aria-hidden="true">{step.icon}</span>
          <div className="process-steps__info">
            <h2 id="steps-heading" className="process-steps__title">{step.name}</h2>
            <span className="process-steps__badge">
              Phase {phaseIndex + 1} of {totalPhases} · {step.duration}
            </span>
          </div>
        </div>

        {/* Description */}
        <p className="process-steps__description">{step.description}</p>

        {/* Key Activities */}
        {step.keyActivities && step.keyActivities.length > 0 && (
          <div className="process-steps__section">
            <h3 className="process-steps__section-title">
              <span aria-hidden="true">📌</span> Key Activities
            </h3>
            <ul className="process-steps__list" aria-label="Key activities for this phase">
              {step.keyActivities.map((activity, i) => (
                <li key={i} className="process-steps__list-item">{activity}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Required Documents */}
        {step.documents && step.documents.length > 0 && (
          <div className="process-steps__section">
            <h3 className="process-steps__section-title">
              <span aria-hidden="true">📄</span> Documents Required
            </h3>
            <ul className="process-steps__list" aria-label="Required documents">
              {step.documents.map((doc, i) => (
                <li key={i} className="process-steps__list-item">{doc}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Voter Requirements */}
        {step.requirements && step.requirements.length > 0 && (
          <div className="process-steps__section">
            <h3 className="process-steps__section-title">
              <span aria-hidden="true">✅</span> What You Should Do
            </h3>
            <ul className="process-steps__list" aria-label="Actions for voters">
              {step.requirements.map((req, i) => (
                <li key={i} className="process-steps__list-item">{req}</li>
              ))}
            </ul>
          </div>
        )}

        {/* ECI Role */}
        {step.eciRole && (
          <div className="process-steps__eci-note" role="note">
            <strong>🏛️ ECI Role:</strong> {step.eciRole}
          </div>
        )}

        {/* Navigation */}
        <nav className="process-steps__nav" aria-label="Phase navigation">
          <button
            className="btn btn--secondary"
            onClick={onPrevious}
            disabled={!canGoBack}
            aria-label="Go to previous phase"
          >
            ← Previous Phase
          </button>
          <span className="process-steps__badge" aria-live="polite">
            {phaseIndex + 1} / {totalPhases}
          </span>
          <button
            className="btn btn--primary"
            onClick={onAdvance}
            disabled={!canAdvance}
            aria-label="Go to next phase"
          >
            Next Phase →
          </button>
        </nav>
      </div>
    </section>
  );
}

ProcessSteps.propTypes = {
  /** Current step details object from ElectionEngine */
  step: PropTypes.shape({
    id: PropTypes.string,
    name: PropTypes.string.isRequired,
    icon: PropTypes.string,
    description: PropTypes.string.isRequired,
    duration: PropTypes.string,
    keyActivities: PropTypes.arrayOf(PropTypes.string),
    documents: PropTypes.arrayOf(PropTypes.string),
    requirements: PropTypes.arrayOf(PropTypes.string),
    eciRole: PropTypes.string,
  }),
  /** Zero-based index of current phase */
  phaseIndex: PropTypes.number.isRequired,
  /** Total number of election phases */
  totalPhases: PropTypes.number.isRequired,
  /** Whether the user can advance to the next phase */
  canAdvance: PropTypes.bool.isRequired,
  /** Whether the user can go back to the previous phase */
  canGoBack: PropTypes.bool.isRequired,
  /** Callback for advancing to next phase */
  onAdvance: PropTypes.func.isRequired,
  /** Callback for going to previous phase */
  onPrevious: PropTypes.func.isRequired,
};

const MemoizedProcessSteps = memo(ProcessSteps);
MemoizedProcessSteps.displayName = 'ProcessSteps';
export default MemoizedProcessSteps;
