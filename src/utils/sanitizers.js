/**
 * @fileoverview Input sanitization utilities to prevent XSS and injection attacks.
 * All sanitization functions are pure and return safe strings.
 *
 * @module utils/sanitizers
 * @author VOTE Team
 * @version 1.0.0
 */

import { MAX_INPUT_LENGTH } from '../constants/index.js';

/**
 * Sanitizes user input by removing HTML tags, special characters,
 * normalizing whitespace, and enforcing length limits.
 *
 * @param {*} input - Raw user input (any type)
 * @returns {string} Sanitized string safe for API transmission and display
 *
 * @example
 * sanitizeInput('<script>alert("xss")</script>Hello');
 * // Returns: 'alertxssHello'
 *
 * sanitizeInput('   Hello   World   ');
 * // Returns: 'Hello World'
 *
 * sanitizeInput(42);
 * // Returns: ''
 */
export function sanitizeInput(input) {
  if (typeof input !== 'string') return '';

  return input
    .replace(/<[^>]*>/g, '')       // Strip all HTML tags
    .replace(/[<>"'&]/g, '')       // Remove dangerous special characters
    .replace(/javascript:/gi, '')  // Remove javascript: protocol
    .replace(/on\w+=/gi, '')       // Remove event handlers (onclick=, etc.)
    .replace(/\s+/g, ' ')         // Normalize whitespace
    .trim()
    .slice(0, MAX_INPUT_LENGTH);   // Enforce character limit
}

/**
 * Validates that a string contains only safe characters for display.
 * Does not modify the input — returns a boolean.
 *
 * @param {string} input - String to validate
 * @returns {boolean} True if the string is safe for display
 *
 * @example
 * isCleanString('Hello World'); // true
 * isCleanString('<script>'); // false
 */
export function isCleanString(input) {
  if (typeof input !== 'string') return false;
  return !/<[^>]*>/.test(input) && !/[<>"']/.test(input);
}

/**
 * Escapes HTML entities in a string for safe insertion into HTML.
 *
 * @param {string} str - String to escape
 * @returns {string} HTML-escaped string
 *
 * @example
 * escapeHtml('<p>Hello & "World"</p>');
 * // Returns: '&lt;p&gt;Hello &amp; &quot;World&quot;&lt;/p&gt;'
 */
export function escapeHtml(str) {
  if (typeof str !== 'string') return '';

  const escapeMap = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };

  return str.replace(/[&<>"']/g, (char) => escapeMap[char]);
}

/**
 * Validates an email-like string format (basic check).
 *
 * @param {string} email - String to validate
 * @returns {boolean} True if the string resembles a valid email
 *
 * @example
 * isValidEmail('user@example.com'); // true
 * isValidEmail('not-an-email'); // false
 */
export function isValidEmail(email) {
  if (typeof email !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
