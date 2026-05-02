/**
 * @fileoverview Unit tests for FirebaseService.
 * Tests initialization, demo mode, analytics, performance, and remote config.
 *
 * @module tests/FirebaseService.test
 */

import { describe, it, expect, beforeEach } from 'vitest';
import FirebaseService from './FirebaseService.js';
import AnalyticsService from './AnalyticsService.js';
import { ANALYTICS_EVENTS, REMOTE_CONFIG_DEFAULTS } from '../constants/index.js';

describe('FirebaseService', () => {
  /** @type {FirebaseService} */
  let service;

  beforeEach(() => {
    service = new FirebaseService();
  });

  // ===========================================================================
  // INITIALIZATION
  // ===========================================================================

  describe('Initialization', () => {
    it('starts as not initialized', () => {
      expect(service.isInitialized()).toBe(false);
    });

    it('initializes in demo mode without API keys', async () => {
      const isLive = await service.initialize();
      expect(isLive).toBe(false);
      expect(service.isDemoMode()).toBe(true);
      expect(service.isInitialized()).toBe(true);
    });

    it('does not re-initialize if already initialized', async () => {
      await service.initialize();
      const result = await service.initialize();
      expect(result).toBe(false);
    });
  });

  // ===========================================================================
  // ANALYTICS (DEMO MODE)
  // ===========================================================================

  describe('Analytics (Demo Mode)', () => {
    beforeEach(async () => {
      await service.initialize();
    });

    it('trackEvent fires without error in demo mode', () => {
      expect(() => service.trackEvent('test_event')).not.toThrow();
    });

    it('tracks phase_viewed event without error', () => {
      expect(() =>
        service.trackEvent(ANALYTICS_EVENTS.PHASE_VIEWED, { phase: 'Registration' })
      ).not.toThrow();
    });

    it('tracks checklist_item_toggled event without error', () => {
      expect(() =>
        service.trackEvent(ANALYTICS_EVENTS.CHECKLIST_TOGGLED, { item_id: 'test', completed: true })
      ).not.toThrow();
    });

    it('tracks quiz_answered event without error', () => {
      expect(() =>
        service.trackEvent(ANALYTICS_EVENTS.QUIZ_ANSWERED, { question_id: 'q1', correct: true })
      ).not.toThrow();
    });

    it('tracks ai_question_asked event without error', () => {
      expect(() =>
        service.trackEvent(ANALYTICS_EVENTS.AI_QUESTION_ASKED, { message: 'test' })
      ).not.toThrow();
    });

    it('tracks language_changed event without error', () => {
      expect(() =>
        service.trackEvent(ANALYTICS_EVENTS.LANGUAGE_CHANGED, { from: 'en', to: 'hi' })
      ).not.toThrow();
    });

    it('tracks calendar_reminder_added event without error', () => {
      expect(() =>
        service.trackEvent(ANALYTICS_EVENTS.CALENDAR_REMINDER_ADDED, { type: 'polling' })
      ).not.toThrow();
    });

    it('all event types are valid strings', () => {
      for (const event of Object.values(ANALYTICS_EVENTS)) {
        expect(typeof event).toBe('string');
        expect(event.length).toBeGreaterThan(0);
      }
    });
  });

  // ===========================================================================
  // PERFORMANCE (DEMO MODE)
  // ===========================================================================

  describe('Performance (Demo Mode)', () => {
    beforeEach(async () => {
      await service.initialize();
    });

    it('startTrace returns false in demo mode', () => {
      expect(service.startTrace('test_trace')).toBe(false);
    });

    it('stopTrace returns false in demo mode', () => {
      expect(service.stopTrace('test_trace')).toBe(false);
    });
  });

  // ===========================================================================
  // REMOTE CONFIG (DEMO MODE)
  // ===========================================================================

  describe('Remote Config (Demo Mode)', () => {
    beforeEach(async () => {
      await service.initialize();
    });

    it('getConfigValue returns default values', () => {
      expect(service.getConfigValue('enable_quiz')).toBe(true);
      expect(service.getConfigValue('ai_temperature')).toBe(0.7);
      expect(service.getConfigValue('quiz_timer_seconds')).toBe(15);
    });

    it('getConfigValue returns null for unknown keys', () => {
      expect(service.getConfigValue('unknown_key')).toBeNull();
    });

    it('getAllConfigValues returns all defaults', () => {
      const all = service.getAllConfigValues();
      expect(all).toHaveProperty('enable_quiz');
      expect(all).toHaveProperty('ai_temperature');
    });
  });
});

// =============================================================================
// ANALYTICS SERVICE TESTS
// =============================================================================

describe('AnalyticsService', () => {
  /** @type {AnalyticsService} */
  let analytics;
  /** @type {FirebaseService} */
  let firebase;

  beforeEach(async () => {
    firebase = new FirebaseService();
    await firebase.initialize();
    analytics = new AnalyticsService(firebase);
  });

  it('track fires without error', () => {
    expect(() => analytics.track('test_event', { key: 'value' })).not.toThrow();
  });

  it('trackPageView fires without error', () => {
    expect(() => analytics.trackPageView('Home')).not.toThrow();
  });

  it('trackPhaseViewed fires without error', () => {
    expect(() => analytics.trackPhaseViewed('Registration', 1)).not.toThrow();
  });

  it('trackChecklistToggle fires without error', () => {
    expect(() => analytics.trackChecklistToggle('item1', true, 'Registration')).not.toThrow();
  });

  it('trackQuizAnswer fires without error', () => {
    expect(() => analytics.trackQuizAnswer('q1', true, 'easy')).not.toThrow();
  });

  it('trackAiQuestion fires without error', () => {
    expect(() => analytics.trackAiQuestion('general', true)).not.toThrow();
  });

  it('trackLanguageChange fires without error', () => {
    expect(() => analytics.trackLanguageChange('en', 'hi')).not.toThrow();
  });

  it('trackError fires without error', () => {
    expect(() => analytics.trackError('Test error', 'TestComponent')).not.toThrow();
  });

  it('works without firebase service', () => {
    const standalone = new AnalyticsService(null);
    expect(() => standalone.track('test', {})).not.toThrow();
  });
});
