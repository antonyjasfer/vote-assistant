/**
 * @fileoverview CvigilReporter — Interactive guide for reporting election violations
 * using ECI's cVIGIL mobile application. Educates users on what can be reported,
 * the process, and expected response times.
 *
 * @module components/CvigilReporter
 * @author VOTE Team
 * @version 1.0.0
 */

import { useState, useCallback, memo } from 'react';
import PropTypes from 'prop-types';

/**
 * Types of violations that can be reported through cVIGIL.
 * @constant {Array<Object>}
 */
const VIOLATION_TYPES = [
  {
    id: 'bribery',
    icon: '💰',
    title: 'Voter Bribery',
    description: 'Distribution of money, liquor, gifts, or any gratification to influence voters.',
    severity: 'high',
    ipcSection: 'Section 171B IPC',
  },
  {
    id: 'intimidation',
    icon: '😰',
    title: 'Voter Intimidation',
    description: 'Threats, coercion, or undue influence to prevent free voting or force a particular vote.',
    severity: 'high',
    ipcSection: 'Section 171C IPC',
  },
  {
    id: 'mcc_violation',
    icon: '📢',
    title: 'MCC Violation',
    description: 'Campaigning during silence period, misuse of government resources, hateful speeches, or defacement of public property.',
    severity: 'medium',
    ipcSection: 'Model Code of Conduct, ECI',
  },
  {
    id: 'booth_capture',
    icon: '🏚️',
    title: 'Booth Capturing',
    description: 'Seizure of polling booth, threatening polling agents, or tampering with EVMs/ballot papers.',
    severity: 'critical',
    ipcSection: 'Section 135A RPA, 1951',
  },
  {
    id: 'impersonation',
    icon: '🎭',
    title: 'Voter Impersonation',
    description: 'Applying to vote or voting in the name of another person at a polling station.',
    severity: 'high',
    ipcSection: 'Section 171D IPC',
  },
  {
    id: 'misinformation',
    icon: '📰',
    title: 'Misinformation / Fake News',
    description: 'Spreading false information about candidates, parties, or the voting process to mislead voters.',
    severity: 'medium',
    ipcSection: 'Section 171G IPC',
  },
];

/**
 * Severity level styling configuration.
 * @constant {Object<string, Object>}
 */
const SEVERITY_CONFIG = {
  critical: { color: 'var(--color-error)', label: 'Critical', bg: 'var(--color-error-bg)' },
  high: { color: 'var(--color-warning)', label: 'High', bg: 'var(--color-warning-bg)' },
  medium: { color: 'var(--color-info)', label: 'Medium', bg: 'var(--color-info-bg)' },
};

/**
 * CvigilReporter — Educates users on election violation reporting.
 * Provides an interactive categorized view of reportable violations.
 *
 * @param {Object} props
 * @param {Function} [props.onViolationViewed] - Callback when a violation type is viewed
 */
function CvigilReporter({ onViolationViewed }) {
  const [selectedViolation, setSelectedViolation] = useState(null);

  /**
   * Handles selecting a violation type for details.
   * @param {Object} violation - The violation object
   */
  const handleSelect = useCallback((violation) => {
    setSelectedViolation((prev) => (prev?.id === violation.id ? null : violation));
    if (onViolationViewed) {
      onViolationViewed(violation.id, violation.title);
    }
  }, [onViolationViewed]);

  return (
    <section className="glass-card" aria-labelledby="cvigil-heading">
      <div className="glass-card__header">
        <span className="glass-card__icon" aria-hidden="true">🛡️</span>
        <h2 className="glass-card__title" id="cvigil-heading">Report Election Violations</h2>
      </div>

      <p className="cvigil__intro">
        <strong>cVIGIL</strong> (Citizen Vigilance) is ECI&apos;s official mobile app for reporting election
        violations. Reports are <strong>geotagged and actioned within 100 minutes</strong>.
      </p>

      {/* Violation types grid */}
      <div className="cvigil__grid" role="list" aria-label="Types of reportable violations">
        {VIOLATION_TYPES.map((violation) => {
          const severity = SEVERITY_CONFIG[violation.severity];
          const isSelected = selectedViolation?.id === violation.id;

          return (
            <button
              key={violation.id}
              className={`cvigil__card ${isSelected ? 'cvigil__card--selected' : ''}`}
              onClick={() => handleSelect(violation)}
              role="listitem"
              aria-expanded={isSelected}
              aria-controls={isSelected ? `cvigil-detail-${violation.id}` : undefined}
              id={`cvigil-btn-${violation.id}`}
            >
              <span className="cvigil__card-icon" aria-hidden="true">{violation.icon}</span>
              <span className="cvigil__card-title">{violation.title}</span>
              <span
                className="cvigil__card-severity"
                style={{ color: severity.color, background: severity.bg }}
              >
                {severity.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Detail panel */}
      {selectedViolation && (
        <div
          className="cvigil__detail"
          id={`cvigil-detail-${selectedViolation.id}`}
          role="region"
          aria-label={`Details about ${selectedViolation.title}`}
        >
          <div className="cvigil__detail-header">
            <span className="cvigil__detail-icon" aria-hidden="true">{selectedViolation.icon}</span>
            <h3 className="cvigil__detail-title">{selectedViolation.title}</h3>
          </div>
          <p className="cvigil__detail-description">{selectedViolation.description}</p>
          <div className="cvigil__detail-legal">
            📖 <em>Legal Reference: {selectedViolation.ipcSection}</em>
          </div>

          <div className="cvigil__detail-howto">
            <h4>How to Report via cVIGIL:</h4>
            <ol className="cvigil__detail-steps">
              <li>Download cVIGIL from Google Play Store or Apple App Store</li>
              <li>Open the app and allow location access (required for geotagging)</li>
              <li>Click &quot;Report Incident&quot; and select the violation type</li>
              <li>Capture photo/video evidence of the violation</li>
              <li>Add a brief description and submit</li>
              <li>Your report is assigned to a Flying Squad within minutes</li>
              <li>Action is taken within 100 minutes — track status in-app</li>
            </ol>
          </div>
        </div>
      )}

      {/* Quick actions */}
      <div className="cvigil__actions">
        <a
          href="https://play.google.com/store/apps/details?id=in.eci.cvigil"
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn--primary btn--sm"
          aria-label="Download cVIGIL from Google Play Store (opens in new tab)"
          id="cvigil-download-android"
        >
          📱 Get cVIGIL (Android)
        </a>
        <a
          href="https://apps.apple.com/in/app/cvigil/id1455338033"
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn--secondary btn--sm"
          aria-label="Download cVIGIL from Apple App Store (opens in new tab)"
          id="cvigil-download-ios"
        >
          📱 Get cVIGIL (iOS)
        </a>
        <a
          href="tel:1950"
          className="btn btn--ghost btn--sm"
          aria-label="Call ECI Helpline 1950"
          id="cvigil-call-1950"
        >
          📞 Call 1950
        </a>
      </div>
    </section>
  );
}

CvigilReporter.propTypes = {
  /** Callback fired when a violation type is viewed; receives (violationId, violationTitle) */
  onViolationViewed: PropTypes.func,
};

const MemoizedCvigilReporter = memo(CvigilReporter);
MemoizedCvigilReporter.displayName = 'CvigilReporter';
export default MemoizedCvigilReporter;
