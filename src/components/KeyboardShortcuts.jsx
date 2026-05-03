/**
 * @fileoverview KeyboardShortcuts — Accessibility component providing keyboard
 * navigation shortcuts for the VOTE assistant. Implements WCAG 2.1 AA keyboard
 * navigation requirements.
 *
 * @module components/KeyboardShortcuts
 * @author VOTE Team
 * @version 1.0.0
 */

import { useEffect, useCallback, useState, memo } from 'react';
import PropTypes from 'prop-types';

/**
 * Keyboard shortcut definitions.
 * @constant {Array<Object>}
 */
const SHORTCUTS = [
  { key: 'ArrowRight', label: 'Next Phase', description: 'Navigate to the next election phase' },
  { key: 'ArrowLeft', label: 'Previous Phase', description: 'Navigate to the previous election phase' },
  { key: '/', label: 'Focus AI Guide', description: 'Jump to the AI Guide search input' },
  { key: '?', label: 'Show Shortcuts', description: 'Toggle this keyboard shortcut panel' },
  { key: 'Escape', label: 'Close', description: 'Close panels and modals' },
];

/**
 * Keyboard shortcuts handler and help panel.
 * Registers global keyboard listeners and shows a help overlay.
 *
 * @param {Object} props
 * @param {Function} props.onNextPhase - Handler for advancing to next phase
 * @param {Function} props.onPrevPhase - Handler for going to previous phase
 * @param {boolean} props.canAdvance - Whether next phase is available
 * @param {boolean} props.canGoBack - Whether previous phase is available
 */
function KeyboardShortcuts({ onNextPhase, onPrevPhase, canAdvance, canGoBack }) {
  const [showHelp, setShowHelp] = useState(false);

  /**
   * Global keyboard event handler.
   * @param {KeyboardEvent} e - Keyboard event
   */
  const handleKeyDown = useCallback((e) => {
    // Skip if user is typing in an input
    const tagName = e.target?.tagName?.toLowerCase();
    if (tagName === 'input' || tagName === 'textarea' || tagName === 'select') return;

    switch (e.key) {
      case 'ArrowRight':
        if (canAdvance) {
          e.preventDefault();
          onNextPhase();
        }
        break;
      case 'ArrowLeft':
        if (canGoBack) {
          e.preventDefault();
          onPrevPhase();
        }
        break;
      case '/':
        e.preventDefault();
        document.getElementById('ai-guide-input')?.focus();
        break;
      case '?':
        e.preventDefault();
        setShowHelp((prev) => !prev);
        break;
      case 'Escape':
        setShowHelp(false);
        break;
      default:
        break;
    }
  }, [canAdvance, canGoBack, onNextPhase, onPrevPhase]);

  /** Register/cleanup global keyboard listener */
  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <>
      {/* Keyboard shortcut hint badge */}
      <button
        className="shortcuts__badge"
        onClick={() => setShowHelp(true)}
        aria-label="Show keyboard shortcuts (press ? key)"
        title="Keyboard shortcuts (?)"
        id="shortcuts-toggle"
      >
        ⌨️ <span className="shortcuts__badge-label">Shortcuts</span>
      </button>

      {/* Help overlay */}
      {showHelp && (
        <div
          className="shortcuts__overlay"
          onClick={() => setShowHelp(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="shortcuts-title"
        >
          <div className="shortcuts__panel" onClick={(e) => e.stopPropagation()}>
            <div className="shortcuts__header">
              <h3 id="shortcuts-title" className="shortcuts__title">⌨️ Keyboard Shortcuts</h3>
              <button
                className="btn btn--ghost btn--sm"
                onClick={() => setShowHelp(false)}
                aria-label="Close keyboard shortcuts panel"
                id="shortcuts-close"
              >
                ✕
              </button>
            </div>
            <div className="shortcuts__list" role="list">
              {SHORTCUTS.map((shortcut) => (
                <div key={shortcut.key} className="shortcuts__item" role="listitem">
                  <kbd className="shortcuts__key">{shortcut.key}</kbd>
                  <div className="shortcuts__info">
                    <span className="shortcuts__label">{shortcut.label}</span>
                    <span className="shortcuts__desc">{shortcut.description}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

KeyboardShortcuts.propTypes = {
  /** Handler for advancing to next phase */
  onNextPhase: PropTypes.func.isRequired,
  /** Handler for going to previous phase */
  onPrevPhase: PropTypes.func.isRequired,
  /** Whether the user can advance to the next phase */
  canAdvance: PropTypes.bool.isRequired,
  /** Whether the user can go back to the previous phase */
  canGoBack: PropTypes.bool.isRequired,
};

const MemoizedKeyboardShortcuts = memo(KeyboardShortcuts);
MemoizedKeyboardShortcuts.displayName = 'KeyboardShortcuts';
export default MemoizedKeyboardShortcuts;
