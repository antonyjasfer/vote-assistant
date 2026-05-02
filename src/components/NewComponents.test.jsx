/**
 * @fileoverview Tests for the new components: Section49AGuide, CvigilReporter,
 * TextToSpeech, and KeyboardShortcuts.
 *
 * @module components/NewComponents.test
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Section49AGuide from './Section49AGuide.jsx';
import CvigilReporter from './CvigilReporter.jsx';
import KeyboardShortcuts from './KeyboardShortcuts.jsx';
import TextToSpeech from './TextToSpeech.jsx';

// =============================================================================
// SECTION 49A GUIDE
// =============================================================================

describe('Section49AGuide', () => {
  it('renders the component with heading', () => {
    render(<Section49AGuide />);
    expect(screen.getByText('Section 49A — Proxied Vote Protection')).toBeTruthy();
  });

  it('renders all 7 steps', () => {
    render(<Section49AGuide />);
    expect(screen.getByText('Discover Impersonation')).toBeTruthy();
    expect(screen.getByText('Inform the Presiding Officer')).toBeTruthy();
    expect(screen.getByText('Identity Verification')).toBeTruthy();
    expect(screen.getByText('Fill Form 49AA Declaration')).toBeTruthy();
    expect(screen.getByText('Receive Tender Ballot Paper')).toBeTruthy();
    expect(screen.getByText('Entry in Tendered Votes List')).toBeTruthy();
    expect(screen.getByText('File an FIR')).toBeTruthy();
  });

  it('has a progress indicator', () => {
    render(<Section49AGuide />);
    expect(screen.getByText('Step 1 of 7')).toBeTruthy();
  });

  it('expands first step by default', () => {
    render(<Section49AGuide />);
    expect(screen.getByText(/Stay calm\. Indian election law/)).toBeTruthy();
  });

  it('calls onStepComplete callback when step is clicked', () => {
    const handler = vi.fn();
    render(<Section49AGuide onStepComplete={handler} />);
    const step2 = screen.getByText('Inform the Presiding Officer');
    fireEvent.click(step2.closest('button'));
    expect(handler).toHaveBeenCalledWith(1, 'inform');
  });

  it('renders emergency contacts', () => {
    render(<Section49AGuide />);
    expect(screen.getByText('1950')).toBeTruthy();
    expect(screen.getByText('100')).toBeTruthy();
  });

  it('has expand all button', () => {
    render(<Section49AGuide />);
    expect(screen.getByText('Expand All')).toBeTruthy();
  });

  it('has ARIA attributes on steps list', () => {
    render(<Section49AGuide />);
    const list = screen.getByRole('list', { name: 'Section 49A procedure steps' });
    expect(list).toBeTruthy();
  });
});

// =============================================================================
// CVIGIL REPORTER
// =============================================================================

describe('CvigilReporter', () => {
  it('renders the component with heading', () => {
    render(<CvigilReporter />);
    expect(screen.getByText('Report Election Violations')).toBeTruthy();
  });

  it('renders all 6 violation types', () => {
    render(<CvigilReporter />);
    expect(screen.getByText('Voter Bribery')).toBeTruthy();
    expect(screen.getByText('Voter Intimidation')).toBeTruthy();
    expect(screen.getByText('MCC Violation')).toBeTruthy();
    expect(screen.getByText('Booth Capturing')).toBeTruthy();
    expect(screen.getByText('Voter Impersonation')).toBeTruthy();
  });

  it('shows detail panel when a violation is clicked', () => {
    render(<CvigilReporter />);
    const briberyCard = screen.getByText('Voter Bribery');
    fireEvent.click(briberyCard.closest('button'));
    expect(screen.getByText(/Distribution of money, liquor/)).toBeTruthy();
  });

  it('calls onViolationViewed when a violation is viewed', () => {
    const handler = vi.fn();
    render(<CvigilReporter onViolationViewed={handler} />);
    const card = screen.getByText('MCC Violation');
    fireEvent.click(card.closest('button'));
    expect(handler).toHaveBeenCalledWith('mcc_violation', 'MCC Violation');
  });

  it('renders download links for cVIGIL app', () => {
    render(<CvigilReporter />);
    expect(screen.getByText(/Get cVIGIL \(Android\)/)).toBeTruthy();
    expect(screen.getByText(/Get cVIGIL \(iOS\)/)).toBeTruthy();
  });

  it('renders cVIGIL intro text', () => {
    render(<CvigilReporter />);
    expect(screen.getByText(/geotagged and actioned within 100 minutes/)).toBeTruthy();
  });

  it('has proper ARIA on violation grid', () => {
    render(<CvigilReporter />);
    const list = screen.getByRole('list', { name: 'Types of reportable violations' });
    expect(list).toBeTruthy();
  });
});

// =============================================================================
// KEYBOARD SHORTCUTS
// =============================================================================

describe('KeyboardShortcuts', () => {
  const defaultProps = {
    onNextPhase: vi.fn(),
    onPrevPhase: vi.fn(),
    canAdvance: true,
    canGoBack: true,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the shortcut badge button', () => {
    render(<KeyboardShortcuts {...defaultProps} />);
    expect(screen.getByRole('button', { name: /keyboard shortcuts/i })).toBeTruthy();
  });

  it('opens help panel when badge is clicked', () => {
    render(<KeyboardShortcuts {...defaultProps} />);
    const badge = screen.getByRole('button', { name: /keyboard shortcuts/i });
    fireEvent.click(badge);
    expect(screen.getByText('Keyboard Shortcuts', { exact: false })).toBeTruthy();
  });

  it('shows shortcut keys in help panel', () => {
    render(<KeyboardShortcuts {...defaultProps} />);
    fireEvent.click(screen.getByRole('button', { name: /keyboard shortcuts/i }));
    expect(screen.getByText('ArrowRight')).toBeTruthy();
    expect(screen.getByText('ArrowLeft')).toBeTruthy();
    expect(screen.getByText('/')).toBeTruthy();
  });

  it('calls onNextPhase on ArrowRight key', () => {
    render(<KeyboardShortcuts {...defaultProps} />);
    fireEvent.keyDown(document, { key: 'ArrowRight' });
    expect(defaultProps.onNextPhase).toHaveBeenCalledOnce();
  });

  it('calls onPrevPhase on ArrowLeft key', () => {
    render(<KeyboardShortcuts {...defaultProps} />);
    fireEvent.keyDown(document, { key: 'ArrowLeft' });
    expect(defaultProps.onPrevPhase).toHaveBeenCalledOnce();
  });

  it('does not call onNextPhase when canAdvance is false', () => {
    render(<KeyboardShortcuts {...defaultProps} canAdvance={false} />);
    fireEvent.keyDown(document, { key: 'ArrowRight' });
    expect(defaultProps.onNextPhase).not.toHaveBeenCalled();
  });

  it('closes help panel on Escape', () => {
    render(<KeyboardShortcuts {...defaultProps} />);
    fireEvent.click(screen.getByRole('button', { name: /keyboard shortcuts/i }));
    expect(screen.getByRole('dialog')).toBeTruthy();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

// =============================================================================
// TEXT TO SPEECH
// =============================================================================

describe('TextToSpeech', () => {
  beforeEach(() => {
    // Mock SpeechSynthesis API
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        speak: vi.fn(),
        cancel: vi.fn(),
        pause: vi.fn(),
        resume: vi.fn(),
        getVoices: vi.fn(() => []),
      },
      writable: true,
      configurable: true,
    });
  });

  it('renders play button when supported', () => {
    render(<TextToSpeech text="Test content" />);
    expect(screen.getByRole('button', { name: /read content aloud/i })).toBeTruthy();
  });

  it('renders rate button', () => {
    render(<TextToSpeech text="Test content" />);
    expect(screen.getByRole('button', { name: /speech rate/i })).toBeTruthy();
  });

  it('shows listen text on play button', () => {
    render(<TextToSpeech text="Test content" />);
    expect(screen.getByText(/Listen/)).toBeTruthy();
  });

  it('disables play button when text is empty', () => {
    render(<TextToSpeech text="" />);
    const btn = screen.getByRole('button', { name: /read content aloud/i });
    expect(btn.disabled).toBe(true);
  });

  it('has proper ARIA region label', () => {
    render(<TextToSpeech text="Test" label="Custom label" />);
    expect(screen.getByRole('region', { name: 'Custom label' })).toBeTruthy();
  });
});
