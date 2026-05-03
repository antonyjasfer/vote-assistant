/**
 * @fileoverview Utility functions for formatting dates, numbers, percentages,
 * and text. All functions are pure (no side effects) and handle edge cases.
 *
 * @module utils/formatters
 * @author VOTE Team
 * @version 1.0.0
 */

/**
 * Formats a number with thousands separators (Indian numbering system).
 *
 * @param {number} num - The number to format
 * @returns {string} Formatted number string (e.g., '96,80,00,000')
 *
 * @example
 * formatNumber(968000000); // '96,80,00,000'
 * formatNumber(1234); // '1,234'
 * formatNumber(0); // '0'
 */
export function formatNumber(num) {
  if (typeof num !== 'number' || Number.isNaN(num)) return '0';
  return num.toLocaleString('en-IN');
}

/**
 * Formats a percentage value with one decimal place.
 *
 * @param {number} value - The percentage value
 * @param {number} [decimals=1] - Number of decimal places
 * @returns {string} Formatted percentage string (e.g., '65.8%')
 *
 * @example
 * formatPercentage(65.79); // '65.8%'
 * formatPercentage(100); // '100.0%'
 * formatPercentage(0); // '0.0%'
 */
export function formatPercentage(value, decimals = 1) {
  if (typeof value !== 'number' || Number.isNaN(value)) return '0.0%';
  return `${value.toFixed(decimals)}%`;
}

/**
 * Formats a Date object or date string to a localized date string.
 *
 * @param {Date|string} date - The date to format
 * @param {string} [locale='en-IN'] - Locale for formatting
 * @returns {string} Formatted date string (e.g., '25 April 2026')
 *
 * @example
 * formatDate(new Date('2026-04-25')); // '25 April 2026'
 * formatDate('invalid'); // 'Invalid Date'
 */
export function formatDate(date, locale = 'en-IN') {
  try {
    const d = date instanceof Date ? date : new Date(date);
    if (Number.isNaN(d.getTime())) return 'Invalid Date';
    return d.toLocaleDateString(locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch (_error) {
    return 'Invalid Date';
  }
}

/**
 * Formats a time duration in seconds to MM:SS format.
 *
 * @param {number} seconds - Duration in seconds
 * @returns {string} Formatted time string (e.g., '02:30')
 *
 * @example
 * formatTime(150); // '02:30'
 * formatTime(15); // '00:15'
 * formatTime(0); // '00:00'
 */
export function formatTime(seconds) {
  if (typeof seconds !== 'number' || Number.isNaN(seconds) || seconds < 0) return '00:00';

  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);

  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Clamps a value between minimum and maximum bounds.
 *
 * @param {number} value - The value to clamp
 * @param {number} min - Minimum bound
 * @param {number} max - Maximum bound
 * @returns {number} Clamped value
 *
 * @example
 * clamp(150, 0, 100); // 100
 * clamp(-5, 0, 100); // 0
 * clamp(50, 0, 100); // 50
 */
export function clamp(value, min, max) {
  if (typeof value !== 'number' || Number.isNaN(value)) return min;
  return Math.max(min, Math.min(max, value));
}

/**
 * Truncates text to a maximum length, adding ellipsis if truncated.
 *
 * @param {string} text - The text to truncate
 * @param {number} maxLength - Maximum character length
 * @returns {string} Truncated text with ellipsis if needed
 *
 * @example
 * truncateText('Hello, World!', 5); // 'Hello…'
 * truncateText('Hi', 10); // 'Hi'
 */
export function truncateText(text, maxLength) {
  if (typeof text !== 'string') return '';
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '…';
}

/**
 * Calculates a percentage value from a part and total.
 *
 * @param {number} part - The numerator
 * @param {number} total - The denominator
 * @returns {number} Percentage value (0–100)
 *
 * @example
 * calculatePercentage(3, 12); // 25
 * calculatePercentage(0, 10); // 0
 * calculatePercentage(5, 0); // 0
 */
export function calculatePercentage(part, total) {
  if (typeof part !== 'number' || typeof total !== 'number') return 0;
  if (total === 0) return 0;
  return Math.round((part / total) * 100);
}

/**
 * Generates a deterministic color based on a string input.
 * Used for consistent category colors in the UI.
 *
 * @param {string} str - Input string to generate color from
 * @returns {string} HSL color string
 *
 * @example
 * stringToColor('Registration'); // 'hsl(142, 70%, 60%)'
 */
export function stringToColor(str) {
  if (typeof str !== 'string' || str.length === 0) return 'hsl(0, 70%, 60%)';

  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }

  const hue = Math.abs(hash % 360);
  return `hsl(${hue}, 70%, 60%)`;
}
