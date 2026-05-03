/**
 * @fileoverview Custom React hook for persistent state using localStorage.
 * Provides a useState-like API that automatically syncs with localStorage.
 *
 * @module hooks/useLocalStorage
 * @author VOTE Team
 * @version 1.0.0
 */

import { useState, useCallback } from 'react';
import Logger from '../utils/logger.js';

/**
 * Custom hook for managing state persisted in localStorage.
 * Handles JSON serialization/deserialization and error recovery.
 *
 * @template T
 * @param {string} key - localStorage key
 * @param {T} initialValue - Default value if no stored value exists
 * @returns {[T, function(T|function(T): T): void, function(): void]} Tuple of [value, setValue, clearValue]
 *
 * @example
 * const [theme, setTheme, clearTheme] = useLocalStorage('theme', 'dark');
 * setTheme('light');
 * clearTheme(); // Removes from localStorage
 */
export function useLocalStorage(key, initialValue) {
  /**
   * Lazy initializer — reads from localStorage only on first render.
   * Falls back to initialValue on any error.
   */
  const [storedValue, setStoredValue] = useState(() => {
    try {
      if (typeof window === 'undefined') return initialValue;
      const item = window.localStorage.getItem(key);
      return item !== null ? JSON.parse(item) : initialValue;
    } catch (error) {
      Logger.warn(`[useLocalStorage] Failed to read "${key}":`, error.message);
      return initialValue;
    }
  });

  /**
   * Sets the value in both state and localStorage.
   * Supports functional updates like useState.
   *
   * @param {T|function(T): T} value - New value or updater function
   */
  const setValue = useCallback(
    (value) => {
      try {
        const valueToStore = value instanceof Function ? value(storedValue) : value;
        setStoredValue(valueToStore);

        if (typeof window !== 'undefined') {
          window.localStorage.setItem(key, JSON.stringify(valueToStore));
        }
      } catch (error) {
        Logger.warn(`[useLocalStorage] Failed to write "${key}":`, error.message);
      }
    },
    [key, storedValue]
  );

  /**
   * Removes the value from localStorage and resets to initialValue.
   */
  const clearValue = useCallback(() => {
    try {
      setStoredValue(initialValue);
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(key);
      }
    } catch (error) {
      Logger.warn(`[useLocalStorage] Failed to clear "${key}":`, error.message);
    }
  }, [key, initialValue]);

  return [storedValue, setValue, clearValue];
}

export default useLocalStorage;
