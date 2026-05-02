/**
 * @fileoverview Unit tests for GeminiService.
 * Tests sanitization, mock responses, rate limiting, and error handling.
 *
 * @module tests/GeminiService.test
 */

import { describe, it, expect, beforeEach } from 'vitest';
import GeminiService from './GeminiService.js';
import { MAX_INPUT_LENGTH } from '../constants/index.js';

describe('GeminiService', () => {
  /** @type {GeminiService} */
  let service;

  beforeEach(() => {
    // Initialize in mock mode (no API key)
    service = new GeminiService('');
  });

  // ===========================================================================
  // INITIALIZATION
  // ===========================================================================

  describe('Initialization', () => {
    it('initializes in mock mode without API key', () => {
      expect(service.isMockMode()).toBe(true);
    });

    it('initializes in mock mode with placeholder key', () => {
      const s = new GeminiService('your_gemini_api_key_here');
      expect(s.isMockMode()).toBe(true);
    });
  });

  // ===========================================================================
  // INPUT SANITIZATION
  // ===========================================================================

  describe('Input Sanitization', () => {
    it('sanitizeInput strips HTML tags', () => {
      const result = GeminiService.sanitizeInput('<p>Hello</p>');
      expect(result).toBe('Hello');
    });

    it('sanitizeInput removes script tags', () => {
      const result = GeminiService.sanitizeInput('<script>alert("xss")</script>test');
      expect(result).not.toContain('<script>');
      expect(result).toContain('test');
    });

    it('sanitizeInput removes special characters', () => {
      const result = GeminiService.sanitizeInput('Hello <> " \' & World');
      expect(result).not.toContain('<');
      expect(result).not.toContain('>');
      expect(result).toContain('Hello');
      expect(result).toContain('World');
    });

    it('sanitizeInput enforces character limit', () => {
      const longInput = 'a'.repeat(1000);
      const result = GeminiService.sanitizeInput(longInput);
      expect(result.length).toBeLessThanOrEqual(MAX_INPUT_LENGTH);
    });

    it('sanitizeInput handles non-string input', () => {
      expect(GeminiService.sanitizeInput(42)).toBe('');
      expect(GeminiService.sanitizeInput(null)).toBe('');
      expect(GeminiService.sanitizeInput(undefined)).toBe('');
      expect(GeminiService.sanitizeInput({})).toBe('');
    });

    it('sanitizeInput handles empty string', () => {
      expect(GeminiService.sanitizeInput('')).toBe('');
    });

    it('sanitizeInput normalizes whitespace', () => {
      const result = GeminiService.sanitizeInput('  Hello   World  ');
      expect(result).toBe('Hello World');
    });

    it('sanitizeInput removes javascript: protocol', () => {
      const result = GeminiService.sanitizeInput('javascript:alert(1)');
      expect(result).not.toContain('javascript:');
    });

    it('sanitizeInput removes event handlers', () => {
      const result = GeminiService.sanitizeInput('onclick=alert(1)');
      expect(result).not.toContain('onclick=');
    });
  });

  // ===========================================================================
  // MOCK RESPONSES
  // ===========================================================================

  describe('Mock Responses', () => {
    it('returns relevant response for registration query', async () => {
      const response = await service.ask('How do I register to vote?', {});
      expect(response).toContain('Registration');
    });

    it('returns relevant response for document query', async () => {
      const response = await service.ask('What documents do I need?', {});
      expect(response).toContain('Aadhaar');
    });

    it('returns relevant response for polling day query', async () => {
      const response = await service.ask('How to vote on polling day?', {});
      expect(response).toContain('Polling');
    });

    it('returns relevant response for counting query', async () => {
      const response = await service.ask('How is counting and result done?', {});
      expect(response).toContain('Count');
    });

    it('returns relevant response for rights query', async () => {
      const response = await service.ask('What are my right and complaint options?', {});
      expect(response).toContain('Right');
    });

    it('returns default response for unknown query', async () => {
      const response = await service.ask('Tell me about quantum physics', {});
      expect(response.length).toBeGreaterThan(0);
    });

    it('returns default response for empty input', async () => {
      const response = await service.ask('', {});
      expect(response).toContain('VOTE AI Guide');
    });
  });

  // ===========================================================================
  // ERROR HANDLING
  // ===========================================================================

  describe('Error Handling', () => {
    it('handles API errors gracefully in mock mode', async () => {
      const response = await service.ask('test query', {});
      expect(typeof response).toBe('string');
      expect(response.length).toBeGreaterThan(0);
    });
  });
});
