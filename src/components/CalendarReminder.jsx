/**
 * @fileoverview CalendarReminder component — "Add to Google Calendar"
 * buttons for election-related dates.
 *
 * @module components/CalendarReminder
 */

import { memo, useCallback } from 'react';
import PropTypes from 'prop-types';

/**
 * Calendar reminder button that opens Google Calendar with pre-filled event data.
 * No OAuth required — uses Google Calendar's URL-based event creation.
 *
 * @param {Object} props
 * @param {Object} props.calendarService - CalendarService instance
 * @param {Function} [props.onReminderAdded] - Callback when a reminder is added
 */
function CalendarReminder({ calendarService, onReminderAdded }) {
  /**
   * Opens Google Calendar with a registration deadline reminder.
   */
  const handleRegistration = useCallback(() => {
    const url = calendarService.createRegistrationReminder();
    window.open(url, '_blank', 'noopener,noreferrer');
    if (onReminderAdded) onReminderAdded('registration');
  }, [calendarService, onReminderAdded]);

  /**
   * Opens Google Calendar with a polling day reminder.
   */
  const handlePollingDay = useCallback(() => {
    const url = calendarService.createPollingDayReminder();
    window.open(url, '_blank', 'noopener,noreferrer');
    if (onReminderAdded) onReminderAdded('polling_day');
  }, [calendarService, onReminderAdded]);

  /**
   * Opens Google Calendar with a results day reminder.
   */
  const handleResults = useCallback(() => {
    const url = calendarService.createResultsReminder();
    window.open(url, '_blank', 'noopener,noreferrer');
    if (onReminderAdded) onReminderAdded('results');
  }, [calendarService, onReminderAdded]);

  return (
    <section className="glass-card" aria-labelledby="calendar-heading">
      <div className="glass-card__header">
        <span className="glass-card__icon" aria-hidden="true">📅</span>
        <h2 className="glass-card__title" id="calendar-heading">Election Reminders</h2>
      </div>

      <div className="calendar-reminder__buttons">
        <button
          className="calendar-btn"
          onClick={handleRegistration}
          aria-label="Add voter registration deadline to Google Calendar (opens in new tab)"
          id="calendar-registration"
        >
          📝 Registration Deadline
        </button>

        <button
          className="calendar-btn"
          onClick={handlePollingDay}
          aria-label="Add election day reminder to Google Calendar (opens in new tab)"
          id="calendar-polling"
        >
          🗳️ Election Day Reminder
        </button>

        <button
          className="calendar-btn"
          onClick={handleResults}
          aria-label="Add results day reminder to Google Calendar (opens in new tab)"
          id="calendar-results"
        >
          📊 Results Day Alert
        </button>
      </div>

      <p className="glass-card__footnote">
        Opens Google Calendar in a new tab with pre-filled event details.
      </p>
    </section>
  );
}

CalendarReminder.propTypes = {
  /** CalendarService instance for generating calendar URLs */
  calendarService: PropTypes.shape({
    createRegistrationReminder: PropTypes.func.isRequired,
    createPollingDayReminder: PropTypes.func.isRequired,
    createResultsReminder: PropTypes.func.isRequired,
  }).isRequired,
  /** Callback fired when a reminder button is clicked */
  onReminderAdded: PropTypes.func,
};

const MemoizedCalendarReminder = memo(CalendarReminder);
MemoizedCalendarReminder.displayName = 'CalendarReminder';
export default MemoizedCalendarReminder;
