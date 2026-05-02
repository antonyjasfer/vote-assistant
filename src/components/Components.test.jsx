/**
 * @fileoverview Component render tests for all UI components.
 * Tests rendering, ARIA attributes, keyboard accessibility, and user interactions.
 *
 * @module tests/Components.test
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ElectionTimeline from './ElectionTimeline.jsx';
import ProcessSteps from './ProcessSteps.jsx';
import VoterChecklist from './VoterChecklist.jsx';
import GoogleMapsEmbed from './GoogleMapsEmbed.jsx';
import CalendarReminder from './CalendarReminder.jsx';
import LanguageSelector from './LanguageSelector.jsx';
import ErrorBoundary from './ErrorBoundary.jsx';

// =============================================================================
// TEST DATA
// =============================================================================

const mockPhases = [
  { id: 'PRE_ELECTION', name: 'Pre-Election', shortName: 'Prep', icon: '📋', duration: '30 days', isActive: true, isComplete: true },
  { id: 'VOTER_REGISTRATION', name: 'Registration', shortName: 'Register', icon: '📝', duration: '60 days', isActive: false, isComplete: false },
  { id: 'POLLING_DAY', name: 'Polling Day', shortName: 'Polling', icon: '🗳️', duration: '1 day', isActive: false, isComplete: false },
];

const mockStep = {
  id: 'VOTER_REGISTRATION',
  name: 'Voter Registration',
  icon: '📝',
  description: 'Citizens register to vote using Form 6.',
  duration: '60 days',
  keyActivities: ['Register online', 'Visit ERO office'],
  documents: ['Aadhaar Card', 'Address Proof'],
  requirements: ['Must be 18+', 'Indian citizen'],
  eciRole: 'ECI processes applications.',
};

const mockChecklist = [
  { id: 'item1', label: 'Check enrollment', description: 'Verify registration', category: 'Registration', completed: false },
  { id: 'item2', label: 'Get Aadhaar', description: 'Keep Aadhaar ready', category: 'Documents', completed: true },
];

const mockCalendarService = {
  createRegistrationReminder: vi.fn(() => 'https://calendar.google.com/test1'),
  createPollingDayReminder: vi.fn(() => 'https://calendar.google.com/test2'),
  createResultsReminder: vi.fn(() => 'https://calendar.google.com/test3'),
};

// =============================================================================
// ELECTION TIMELINE TESTS
// =============================================================================

describe('ElectionTimeline', () => {
  it('renders all phases', () => {
    render(
      <ElectionTimeline phases={mockPhases} currentPhaseIndex={0} onPhaseClick={() => {}} />
    );
    expect(screen.getByText('Prep')).toBeTruthy();
    expect(screen.getByText('Register')).toBeTruthy();
    expect(screen.getByText('Polling')).toBeTruthy();
  });

  it('highlights active phase', () => {
    render(
      <ElectionTimeline phases={mockPhases} currentPhaseIndex={0} onPhaseClick={() => {}} />
    );
    const activeTab = screen.getByRole('tab', { selected: true });
    expect(activeTab).toBeTruthy();
  });

  it('handles phase click', () => {
    const handleClick = vi.fn();
    render(
      <ElectionTimeline phases={mockPhases} currentPhaseIndex={0} onPhaseClick={handleClick} />
    );
    fireEvent.click(screen.getByText('Register'));
    expect(handleClick).toHaveBeenCalledWith('VOTER_REGISTRATION');
  });

  it('has navigation role', () => {
    render(
      <ElectionTimeline phases={mockPhases} currentPhaseIndex={0} onPhaseClick={() => {}} />
    );
    expect(screen.getByRole('navigation')).toBeTruthy();
  });
});

// =============================================================================
// PROCESS STEPS TESTS
// =============================================================================

describe('ProcessSteps', () => {
  it('renders step title and description', () => {
    render(
      <ProcessSteps
        step={mockStep}
        phaseIndex={1}
        totalPhases={7}
        canAdvance={true}
        canGoBack={true}
        onAdvance={() => {}}
        onPrevious={() => {}}
      />
    );
    expect(screen.getByText('Voter Registration')).toBeTruthy();
    expect(screen.getByText(/Citizens register/)).toBeTruthy();
  });

  it('shows requirements list', () => {
    render(
      <ProcessSteps
        step={mockStep}
        phaseIndex={1}
        totalPhases={7}
        canAdvance={true}
        canGoBack={true}
        onAdvance={() => {}}
        onPrevious={() => {}}
      />
    );
    expect(screen.getByText('Must be 18+')).toBeTruthy();
  });

  it('shows documents needed', () => {
    render(
      <ProcessSteps
        step={mockStep}
        phaseIndex={1}
        totalPhases={7}
        canAdvance={true}
        canGoBack={true}
        onAdvance={() => {}}
        onPrevious={() => {}}
      />
    );
    expect(screen.getByText('Aadhaar Card')).toBeTruthy();
  });

  it('disables previous button at first phase', () => {
    render(
      <ProcessSteps
        step={mockStep}
        phaseIndex={0}
        totalPhases={7}
        canAdvance={true}
        canGoBack={false}
        onAdvance={() => {}}
        onPrevious={() => {}}
      />
    );
    const prevBtn = screen.getByText('← Previous Phase');
    expect(prevBtn.disabled).toBe(true);
  });
});

// =============================================================================
// VOTER CHECKLIST TESTS
// =============================================================================

describe('VoterChecklist', () => {
  it('renders all items', () => {
    render(
      <VoterChecklist checklist={mockChecklist} readiness={50} onToggle={() => {}} />
    );
    expect(screen.getByText('Check enrollment')).toBeTruthy();
    expect(screen.getByText('Get Aadhaar')).toBeTruthy();
  });

  it('shows progress bar', () => {
    render(
      <VoterChecklist checklist={mockChecklist} readiness={50} onToggle={() => {}} />
    );
    expect(screen.getByText('50% Ready')).toBeTruthy();
  });

  it('toggles item on click', () => {
    const handleToggle = vi.fn();
    render(
      <VoterChecklist checklist={mockChecklist} readiness={50} onToggle={handleToggle} />
    );
    fireEvent.click(screen.getByText('Check enrollment'));
    expect(handleToggle).toHaveBeenCalledWith('item1');
  });

  it('has checkbox role for items', () => {
    render(
      <VoterChecklist checklist={mockChecklist} readiness={50} onToggle={() => {}} />
    );
    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes.length).toBe(2);
  });
});

// =============================================================================
// GOOGLE MAPS EMBED TESTS
// =============================================================================

describe('GoogleMapsEmbed', () => {
  it('renders iframe', () => {
    render(<GoogleMapsEmbed />);
    const iframe = document.querySelector('iframe');
    expect(iframe).toBeTruthy();
  });

  it('has lazy loading', () => {
    render(<GoogleMapsEmbed />);
    const iframe = document.querySelector('iframe');
    expect(iframe.getAttribute('loading')).toBe('lazy');
  });

  it('has ARIA label', () => {
    render(<GoogleMapsEmbed title="Test map" />);
    const iframe = document.querySelector('iframe');
    expect(iframe.getAttribute('aria-label')).toBe('Test map');
  });
});

// =============================================================================
// CALENDAR REMINDER TESTS
// =============================================================================

describe('CalendarReminder', () => {
  it('renders all reminder buttons', () => {
    render(
      <CalendarReminder calendarService={mockCalendarService} />
    );
    expect(screen.getByText(/Registration Deadline/)).toBeTruthy();
    expect(screen.getByText(/Election Day/)).toBeTruthy();
    expect(screen.getByText(/Results Day/)).toBeTruthy();
  });

  it('calls service on click', () => {
    const windowOpen = vi.spyOn(window, 'open').mockImplementation(() => {});
    render(
      <CalendarReminder calendarService={mockCalendarService} />
    );
    fireEvent.click(screen.getByText(/Registration Deadline/));
    expect(mockCalendarService.createRegistrationReminder).toHaveBeenCalled();
    windowOpen.mockRestore();
  });
});

// =============================================================================
// LANGUAGE SELECTOR TESTS
// =============================================================================

describe('LanguageSelector', () => {
  it('renders with current language', () => {
    render(
      <LanguageSelector currentLang="en" onLanguageChange={() => {}} />
    );
    const select = screen.getByRole('combobox');
    expect(select.value).toBe('en');
  });

  it('fires onChange event', () => {
    const handleChange = vi.fn();
    render(
      <LanguageSelector currentLang="en" onLanguageChange={handleChange} />
    );
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'hi' } });
    expect(handleChange).toHaveBeenCalledWith('hi');
  });
});

// =============================================================================
// ERROR BOUNDARY TESTS
// =============================================================================

describe('ErrorBoundary', () => {
  it('renders children normally', () => {
    render(
      <ErrorBoundary>
        <div>Child content</div>
      </ErrorBoundary>
    );
    expect(screen.getByText('Child content')).toBeTruthy();
  });

  it('catches errors and shows fallback', () => {
    const ThrowError = () => { throw new Error('Test error'); };
    // Suppress console.error during error boundary test
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <ErrorBoundary>
        <ThrowError />
      </ErrorBoundary>
    );
    expect(screen.getByText('Something went wrong')).toBeTruthy();
    spy.mockRestore();
  });

  it('shows recovery button', () => {
    const ThrowError = () => { throw new Error('Test'); };
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <ErrorBoundary>
        <ThrowError />
      </ErrorBoundary>
    );
    expect(screen.getByText('🔄 Try Again')).toBeTruthy();
    spy.mockRestore();
  });
});
