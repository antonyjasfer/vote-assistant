/**
 * @fileoverview Google Calendar integration service.
 * Generates "Add to Google Calendar" URLs for election-related events.
 * No OAuth required — uses Google Calendar's public event creation URL scheme.
 *
 * @module services/CalendarService
 * @author VOTE Team
 * @version 1.0.0
 */

// =============================================================================
// CALENDAR SERVICE
// =============================================================================

/**
 * Service for creating Google Calendar event links.
 * Uses Google Calendar's URL-based event creation (no authentication needed).
 *
 * @class
 * @example
 * const calendar = new CalendarService();
 * const url = calendar.createElectionReminderUrl({
 *   title: 'Lok Sabha Election Day',
 *   date: '2026-05-01',
 *   location: 'Your Polling Station',
 * });
 * window.open(url, '_blank');
 */
class CalendarService {
  /**
   * Generates a Google Calendar "Add Event" URL.
   *
   * @param {Object} eventData - Event configuration
   * @param {string} eventData.title - Event title
   * @param {string} eventData.description - Event description
   * @param {string} eventData.date - Start date (YYYY-MM-DD format)
   * @param {string} [eventData.endDate] - End date (defaults to same day)
   * @param {string} [eventData.location] - Event location
   * @param {string} [eventData.startTime] - Start time (HH:MM format, 24h)
   * @param {string} [eventData.endTime] - End time (HH:MM format, 24h)
   * @returns {string} Google Calendar URL for event creation
   *
   * @example
   * const url = calendar.createEventUrl({
   *   title: 'Election Day - Cast Your Vote',
   *   description: 'Remember to carry your Voter ID...',
   *   date: '2026-05-01',
   *   startTime: '07:00',
   *   endTime: '18:00',
   *   location: 'Your Polling Station',
   * });
   */
  createEventUrl(eventData) {
    const { title, description, date, endDate, location, startTime, endTime } = eventData;

    const baseUrl = 'https://calendar.google.com/calendar/render';
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: title || 'Election Reminder',
      details: description || 'VOTE Election Process Education Assistant Reminder',
    });

    // Format dates
    if (date) {
      if (startTime && endTime) {
        // Specific time event
        const start = this._formatDateTime(date, startTime);
        const end = this._formatDateTime(endDate || date, endTime);
        params.set('dates', `${start}/${end}`);
      } else {
        // All-day event
        const start = date.replace(/-/g, '');
        const end = (endDate || date).replace(/-/g, '');
        params.set('dates', `${start}/${end}`);
      }
    }

    if (location) {
      params.set('location', location);
    }

    return `${baseUrl}?${params.toString()}`;
  }

  /**
   * Creates a voter registration deadline reminder URL.
   *
   * @param {string} [date='2026-05-01'] - Deadline date
   * @returns {string} Google Calendar URL
   *
   * @example
   * const url = calendar.createRegistrationReminder('2026-04-15');
   * window.open(url, '_blank');
   */
  createRegistrationReminder(date = '2026-05-01') {
    return this.createEventUrl({
      title: '📝 Voter Registration Deadline - Act Now!',
      description:
        'Last date to register as a voter. Visit voters.eci.gov.in to complete Form 6.\n\n' +
        'Documents needed:\n' +
        '• Aadhaar Card\n' +
        '• Age Proof (birth certificate / 10th marksheet)\n' +
        '• Address Proof\n' +
        '• Passport-size Photo\n\n' +
        'Created by VOTE Election Process Education Assistant',
      date,
      location: 'Electoral Registration Office',
    });
  }

  /**
   * Creates a polling day reminder URL.
   *
   * @param {string} [date='2026-05-01'] - Election date
   * @param {string} [pollingStation='Your Polling Station'] - Polling location
   * @returns {string} Google Calendar URL
   *
   * @example
   * const url = calendar.createPollingDayReminder('2026-05-01', 'Govt. School, Anna Nagar');
   */
  createPollingDayReminder(date = '2026-05-01', pollingStation = 'Your Polling Station') {
    return this.createEventUrl({
      title: '🗳️ Election Day - Go Vote!',
      description:
        'Today is polling day! Exercise your democratic right.\n\n' +
        'Checklist:\n' +
        '✅ Carry Voter ID (EPIC) or approved photo ID\n' +
        '✅ Know your polling station location\n' +
        '✅ Arrive before 6:00 PM\n' +
        '✅ Press the button next to your candidate on EVM\n' +
        '✅ Verify your vote on VVPAT slip (7 seconds)\n\n' +
        '📞 ECI Helpline: 1950\n\n' +
        'Created by VOTE Election Process Education Assistant',
      date,
      startTime: '07:00',
      endTime: '18:00',
      location: pollingStation,
    });
  }

  /**
   * Creates a results watching reminder URL.
   *
   * @param {string} [date='2026-05-04'] - Counting date
   * @returns {string} Google Calendar URL
   */
  createResultsReminder(date = '2026-05-04') {
    return this.createEventUrl({
      title: '📊 Election Results Day - Watch Live',
      description:
        'Vote counting begins at 8:00 AM.\n\n' +
        'Follow live results at:\n' +
        '• results.eci.gov.in\n' +
        '• Accredited news channels\n\n' +
        'Created by VOTE Election Process Education Assistant',
      date,
      startTime: '08:00',
      endTime: '20:00',
    });
  }

  /**
   * Formats a date and time into Google Calendar's datetime format.
   *
   * @private
   * @param {string} date - Date in YYYY-MM-DD format
   * @param {string} time - Time in HH:MM format
   * @returns {string} Formatted datetime string (YYYYMMDDTHHMMSS)
   */
  _formatDateTime(date, time) {
    const d = date.replace(/-/g, '');
    const t = time.replace(/:/g, '') + '00';
    return `${d}T${t}`;
  }
}

export default CalendarService;
