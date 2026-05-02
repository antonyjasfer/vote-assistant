/**
 * @fileoverview Unit tests for sanitization utilities.
 *
 * @module tests/sanitizers.test
 */

import { describe, it, expect } from 'vitest';
import { sanitizeInput, isCleanString, escapeHtml, isValidEmail } from './sanitizers.js';

describe('Sanitizers', () => {
  describe('sanitizeInput', () => {
    it('strips HTML tags', () => {
      expect(sanitizeInput('<p>Hello</p>')).toBe('Hello');
    });

    it('removes script tags completely', () => {
      const result = sanitizeInput('<script>alert("xss")</script>safe');
      expect(result).not.toContain('<script>');
      expect(result).toContain('safe');
    });

    it('removes dangerous characters', () => {
      const result = sanitizeInput('Test <> " \' &');
      expect(result).not.toContain('<');
      expect(result).not.toContain('>');
    });

    it('enforces length limit', () => {
      const long = 'x'.repeat(1000);
      expect(sanitizeInput(long).length).toBeLessThanOrEqual(500);
    });

    it('handles non-string types', () => {
      expect(sanitizeInput(undefined)).toBe('');
      expect(sanitizeInput(null)).toBe('');
      expect(sanitizeInput(123)).toBe('');
      expect(sanitizeInput({})).toBe('');
      expect(sanitizeInput([])).toBe('');
    });

    it('normalizes whitespace', () => {
      expect(sanitizeInput('  a   b  ')).toBe('a b');
    });

    it('removes javascript: protocol', () => {
      expect(sanitizeInput('javascript:void(0)')).not.toContain('javascript:');
    });

    it('removes event handlers', () => {
      expect(sanitizeInput('onclick=doStuff()')).not.toContain('onclick=');
    });
  });

  describe('isCleanString', () => {
    it('returns true for clean strings', () => {
      expect(isCleanString('Hello World')).toBe(true);
    });

    it('returns false for HTML strings', () => {
      expect(isCleanString('<script>')).toBe(false);
    });

    it('returns false for non-strings', () => {
      expect(isCleanString(42)).toBe(false);
    });
  });

  describe('escapeHtml', () => {
    it('escapes all HTML entities', () => {
      const result = escapeHtml('<p>"Hello" & \'World\'</p>');
      expect(result).toContain('&lt;');
      expect(result).toContain('&gt;');
      expect(result).toContain('&quot;');
      expect(result).toContain('&amp;');
      expect(result).toContain('&#39;');
    });

    it('handles non-string input', () => {
      expect(escapeHtml(42)).toBe('');
    });
  });

  describe('isValidEmail', () => {
    it('accepts valid email', () => {
      expect(isValidEmail('user@example.com')).toBe(true);
    });

    it('rejects invalid email', () => {
      expect(isValidEmail('not-an-email')).toBe(false);
    });

    it('rejects non-string', () => {
      expect(isValidEmail(42)).toBe(false);
    });
  });
});
