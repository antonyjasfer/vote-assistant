/**
 * @fileoverview Structured logging utility for the VOTE assistant.
 * Provides environment-aware logging that only outputs in development mode.
 * Prevents accidental console usage in production builds.
 *
 * @module utils/logger
 * @author VOTE Team
 * @version 1.0.0
 */

/**
 * Whether the application is running in development mode.
 * @constant {boolean}
 * @private
 */
const IS_DEV = typeof import.meta !== 'undefined' && import.meta.env?.DEV === true;

/**
 * Structured logger that suppresses output in production.
 * Use this instead of raw `console.*` calls throughout the application.
 *
 * @namespace Logger
 *
 * @example
 * import { Logger } from '../utils/logger.js';
 * Logger.info('[MyService]', 'Initialized');
 * Logger.warn('[MyService]', 'Fallback mode', { reason: 'no API key' });
 * Logger.error('[MyService]', 'Critical failure', error.message);
 */
const Logger = Object.freeze({
  /**
   * Logs an informational message (development only).
   *
   * @param {...*} args - Values to log
   */
  info(...args) {
    if (IS_DEV) {
      globalThis.console.info(...args);
    }
  },

  /**
   * Logs a warning message (development only).
   *
   * @param {...*} args - Values to log
   */
  warn(...args) {
    if (IS_DEV) {
      globalThis.console.warn(...args);
    }
  },

  /**
   * Logs an error message (development only).
   *
   * @param {...*} args - Values to log
   */
  error(...args) {
    if (IS_DEV) {
      globalThis.console.error(...args);
    }
  },
});

export default Logger;
