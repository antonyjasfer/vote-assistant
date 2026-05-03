/**
 * @fileoverview ElectionTimeline component — Interactive horizontal timeline
 * showing all 7 election phases with active/complete/future states.
 *
 * @module components/ElectionTimeline
 */

import { memo } from 'react';
import PropTypes from 'prop-types';

/**
 * Interactive election phase timeline.
 * Displays all phases as clickable nodes with connector lines.
 *
 * @param {Object} props
 * @param {Array} props.phases - Array of phase state objects
 * @param {number} props.currentPhaseIndex - Index of the active phase
 * @param {Function} props.onPhaseClick - Handler for phase selection
 */
function ElectionTimeline({ phases, currentPhaseIndex: _currentPhaseIndex, onPhaseClick }) {
  return (
    <div className="glass-card glass-card--elevated" role="navigation" aria-label="Election timeline">
      <div className="glass-card__header">
        <span className="glass-card__icon" aria-hidden="true">📊</span>
        <h2 className="glass-card__title">Election Timeline</h2>
      </div>

      <div className="timeline">
        <div className="timeline__track" role="tablist" aria-label="Election phases">
          {phases.map((phase, index) => {
            const stateClass = phase.isActive
              ? 'timeline__phase--active'
              : phase.isComplete
              ? 'timeline__phase--complete'
              : 'timeline__phase--future';

            return (
              <button
                key={phase.id}
                className={`timeline__phase ${stateClass}`}
                onClick={() => onPhaseClick(phase.id)}
                role="tab"
                aria-selected={phase.isActive}
                aria-label={`${phase.name} — ${phase.isActive ? 'Current phase' : phase.isComplete ? 'Completed' : 'Upcoming'}`}
                aria-current={phase.isActive ? 'step' : undefined}
                tabIndex={phase.isActive ? 0 : -1}
                id={`phase-tab-${index}`}
              >
                <div className="timeline__node" aria-hidden="true">
                  {phase.isComplete && !phase.isActive ? '✓' : phase.icon || index + 1}
                </div>
                <span className="timeline__label">{phase.shortName}</span>
                <span className="timeline__duration">{phase.duration}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

ElectionTimeline.propTypes = {
  /** Array of phase state objects with id, name, isActive, isComplete */
  phases: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      shortName: PropTypes.string.isRequired,
      icon: PropTypes.string,
      duration: PropTypes.string,
      isActive: PropTypes.bool.isRequired,
      isComplete: PropTypes.bool.isRequired,
    })
  ).isRequired,
  /** Zero-based index of the currently active phase */
  currentPhaseIndex: PropTypes.number.isRequired,
  /** Callback fired when a phase is clicked; receives phase ID */
  onPhaseClick: PropTypes.func.isRequired,
};

const MemoizedElectionTimeline = memo(ElectionTimeline);
MemoizedElectionTimeline.displayName = 'ElectionTimeline';
export default MemoizedElectionTimeline;
