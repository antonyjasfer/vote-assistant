/**
 * @fileoverview VoterChecklist component — Interactive voter readiness checklist
 * with category grouping, progress tracking, and localStorage persistence.
 *
 * @module components/VoterChecklist
 */

import { memo, useMemo } from 'react';
import PropTypes from 'prop-types';
import { CHECKLIST_CATEGORIES } from '../constants/index.js';

/**
 * Interactive voter readiness checklist with progress tracking.
 * Items are grouped by category and persist via the engine's checklist state.
 *
 * @param {Object} props
 * @param {Array} props.checklist - Array of checklist item objects
 * @param {number} props.readiness - Percentage of items completed (0–100)
 * @param {Function} props.onToggle - Handler for toggling an item
 */
function VoterChecklist({ checklist, readiness, onToggle }) {
  /** Group items by category for display */
  const grouped = useMemo(() => {
    const groups = {};
    for (const category of CHECKLIST_CATEGORIES) {
      groups[category] = checklist.filter((item) => item.category === category);
    }
    return groups;
  }, [checklist]);

  const completedCount = checklist.filter((i) => i.completed).length;
  const totalCount = checklist.length;

  return (
    <section className="glass-card" aria-labelledby="checklist-heading">
      <div className="glass-card__header">
        <span className="glass-card__icon" aria-hidden="true">✅</span>
        <h2 className="glass-card__title" id="checklist-heading">Voter Readiness</h2>
      </div>

      <div className="checklist">
        {/* Progress bar */}
        <div className="checklist__progress" role="progressbar" aria-valuenow={readiness} aria-valuemin={0} aria-valuemax={100} aria-label={`Voter readiness: ${readiness}%`}>
          <div className="checklist__progress-bar">
            <div
              className="checklist__progress-fill"
              style={{ width: `${readiness}%` }}
            />
          </div>
          <div className="checklist__progress-text">
            <span>{readiness}% Ready</span>
            <span>{completedCount}/{totalCount} items</span>
          </div>
        </div>

        {/* Category groups */}
        {CHECKLIST_CATEGORIES.map((category) => {
          const items = grouped[category] || [];
          if (items.length === 0) return null;

          const catCompleted = items.filter((i) => i.completed).length;

          return (
            <div key={category} className="checklist__category">
              <div className="checklist__category-header">
                <span className="checklist__category-name">{category}</span>
                <span className="checklist__category-count">
                  {catCompleted}/{items.length}
                </span>
              </div>

              <div className="checklist__items" role="group" aria-label={`${category} checklist items`}>
                {items.map((item) => (
                  <div
                    key={item.id}
                    className={`checklist__item ${item.completed ? 'checklist__item--completed' : ''}`}
                    onClick={() => onToggle(item.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onToggle(item.id);
                      }
                    }}
                    role="checkbox"
                    aria-checked={item.completed}
                    aria-label={`${item.label} — ${item.completed ? 'Completed' : 'Not completed'}`}
                    tabIndex={0}
                    id={`checklist-${item.id}`}
                  >
                    <div className="checklist__checkbox">
                      <span className="checklist__checkbox-icon" aria-hidden="true">✓</span>
                    </div>
                    <div>
                      <div className="checklist__item-label">{item.label}</div>
                      <div className="checklist__item-description">{item.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

VoterChecklist.propTypes = {
  /** Array of checklist item objects */
  checklist: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      description: PropTypes.string,
      category: PropTypes.string.isRequired,
      completed: PropTypes.bool.isRequired,
    })
  ).isRequired,
  /** Percentage of completed items (0–100) */
  readiness: PropTypes.number.isRequired,
  /** Callback for toggling a checklist item; receives item ID */
  onToggle: PropTypes.func.isRequired,
};

const MemoizedVoterChecklist = memo(VoterChecklist);
MemoizedVoterChecklist.displayName = 'VoterChecklist';
export default MemoizedVoterChecklist;
