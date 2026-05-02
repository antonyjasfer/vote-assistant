/**
 * @fileoverview Unit tests for utility formatters.
 *
 * @module tests/formatters.test
 */

import { describe, it, expect } from 'vitest';
import {
  formatNumber,
  formatPercentage,
  formatDate,
  formatTime,
  clamp,
  truncateText,
  calculatePercentage,
  stringToColor,
} from './formatters.js';

describe('Formatters', () => {
  describe('formatNumber', () => {
    it('formats large numbers with Indian separators', () => {
      const result = formatNumber(968000000);
      expect(result).toContain('96');
    });

    it('handles zero', () => {
      expect(formatNumber(0)).toBe('0');
    });

    it('handles NaN', () => {
      expect(formatNumber(NaN)).toBe('0');
    });

    it('handles non-number input', () => {
      expect(formatNumber('abc')).toBe('0');
    });
  });

  describe('formatPercentage', () => {
    it('formats with one decimal place', () => {
      expect(formatPercentage(65.79)).toBe('65.8%');
    });

    it('formats 100%', () => {
      expect(formatPercentage(100)).toBe('100.0%');
    });

    it('formats 0%', () => {
      expect(formatPercentage(0)).toBe('0.0%');
    });

    it('handles NaN', () => {
      expect(formatPercentage(NaN)).toBe('0.0%');
    });
  });

  describe('formatDate', () => {
    it('formats valid date', () => {
      const result = formatDate(new Date('2026-04-25'));
      expect(result).toContain('2026');
    });

    it('handles invalid input', () => {
      expect(formatDate('invalid')).toBe('Invalid Date');
    });
  });

  describe('formatTime', () => {
    it('formats 150 seconds as 02:30', () => {
      expect(formatTime(150)).toBe('02:30');
    });

    it('formats 15 seconds as 00:15', () => {
      expect(formatTime(15)).toBe('00:15');
    });

    it('formats 0 seconds as 00:00', () => {
      expect(formatTime(0)).toBe('00:00');
    });

    it('handles negative values', () => {
      expect(formatTime(-5)).toBe('00:00');
    });
  });

  describe('clamp', () => {
    it('clamps above max', () => {
      expect(clamp(150, 0, 100)).toBe(100);
    });

    it('clamps below min', () => {
      expect(clamp(-5, 0, 100)).toBe(0);
    });

    it('returns value when in range', () => {
      expect(clamp(50, 0, 100)).toBe(50);
    });

    it('handles NaN', () => {
      expect(clamp(NaN, 0, 100)).toBe(0);
    });
  });

  describe('truncateText', () => {
    it('truncates long text with ellipsis', () => {
      const result = truncateText('Hello, World!', 5);
      expect(result).toBe('Hello…');
    });

    it('returns short text unchanged', () => {
      expect(truncateText('Hi', 10)).toBe('Hi');
    });

    it('handles non-string input', () => {
      expect(truncateText(42, 10)).toBe('');
    });
  });

  describe('calculatePercentage', () => {
    it('calculates correct percentage', () => {
      expect(calculatePercentage(3, 12)).toBe(25);
    });

    it('returns 0 for zero total', () => {
      expect(calculatePercentage(5, 0)).toBe(0);
    });

    it('returns 0 for non-number input', () => {
      expect(calculatePercentage('a', 10)).toBe(0);
    });
  });

  describe('stringToColor', () => {
    it('returns HSL color string', () => {
      const color = stringToColor('Registration');
      expect(color).toMatch(/^hsl\(\d+, 70%, 60%\)$/);
    });

    it('handles empty string', () => {
      expect(stringToColor('')).toBe('hsl(0, 70%, 60%)');
    });

    it('returns consistent color for same input', () => {
      const c1 = stringToColor('test');
      const c2 = stringToColor('test');
      expect(c1).toBe(c2);
    });
  });
});
