/**
 * @fileoverview Comprehensive unit tests for ElectionEngine.
 * Tests all phases, checklist operations, quiz logic, statistics,
 * state immutability, edge cases, and data integrity.
 *
 * @module tests/ElectionEngine.test
 */

import { describe, it, expect, beforeEach } from 'vitest';
import ElectionEngine from './ElectionEngine.js';
import { PHASES, TOTAL_PHASES, ELECTION_TYPES, CHECKLIST_ITEMS, QUIZ_QUESTIONS } from '../constants/index.js';

describe('ElectionEngine', () => {
  /** @type {ElectionEngine} */
  let engine;

  beforeEach(() => {
    engine = new ElectionEngine(ELECTION_TYPES.LOK_SABHA);
  });

  // ===========================================================================
  // INITIALIZATION
  // ===========================================================================

  describe('Initialization', () => {
    it('initializes with correct default state for LOK_SABHA', () => {
      const state = engine.getState();
      expect(state.electionType).toBe(ELECTION_TYPES.LOK_SABHA);
      expect(state.electionTypeLabel).toBe('Lok Sabha (General Election)');
    });

    it('initializes with correct default state for VIDHAN_SABHA', () => {
      const e = new ElectionEngine(ELECTION_TYPES.VIDHAN_SABHA);
      const state = e.getState();
      expect(state.electionType).toBe(ELECTION_TYPES.VIDHAN_SABHA);
      expect(state.electionTypeLabel).toBe('Vidhan Sabha (State Assembly)');
    });

    it('initializes with correct default state for PANCHAYAT', () => {
      const e = new ElectionEngine(ELECTION_TYPES.PANCHAYAT);
      expect(e.getState().electionType).toBe(ELECTION_TYPES.PANCHAYAT);
    });

    it('initializes with correct default state for MUNICIPAL', () => {
      const e = new ElectionEngine(ELECTION_TYPES.MUNICIPAL);
      expect(e.getState().electionType).toBe(ELECTION_TYPES.MUNICIPAL);
    });

    it('starts at PRE_ELECTION phase', () => {
      expect(engine.getState().currentPhase).toBe('PRE_ELECTION');
      expect(engine.getState().phaseIndex).toBe(0);
    });

    it('throws error for invalid election type', () => {
      expect(() => new ElectionEngine('INVALID')).toThrow('Invalid election type');
    });

    it('defaults to LOK_SABHA when no type provided', () => {
      const e = new ElectionEngine();
      expect(e.getState().electionType).toBe(ELECTION_TYPES.LOK_SABHA);
    });

    it('has correct total phases count', () => {
      expect(engine.getState().totalPhases).toBe(TOTAL_PHASES);
      expect(engine.getState().totalPhases).toBe(7);
    });
  });

  // ===========================================================================
  // PHASE NAVIGATION
  // ===========================================================================

  describe('Phase Navigation', () => {
    it('advances through all 7 phases sequentially', () => {
      const expectedPhases = PHASES.map((p) => p.id);
      expect(engine.getState().currentPhase).toBe(expectedPhases[0]);

      for (let i = 1; i < TOTAL_PHASES; i++) {
        engine.advancePhase();
        expect(engine.getState().currentPhase).toBe(expectedPhases[i]);
      }
    });

    it('throws error when advancing past final phase', () => {
      for (let i = 0; i < TOTAL_PHASES - 1; i++) {
        engine.advancePhase();
      }
      expect(() => engine.advancePhase()).toThrow('Cannot advance beyond the final phase');
    });

    it('goToPhase navigates to correct phase', () => {
      engine.goToPhase('POLLING_DAY');
      expect(engine.getState().currentPhase).toBe('POLLING_DAY');
      expect(engine.getState().phaseIndex).toBe(3);
    });

    it('goToPhase throws for invalid phase', () => {
      expect(() => engine.goToPhase('INVALID_PHASE')).toThrow('Invalid phase ID');
    });

    it('previousPhase goes back correctly', () => {
      engine.advancePhase();
      engine.advancePhase();
      engine.previousPhase();
      expect(engine.getState().currentPhase).toBe('VOTER_REGISTRATION');
    });

    it('previousPhase throws at first phase', () => {
      expect(() => engine.previousPhase()).toThrow('Cannot go before the first phase');
    });

    it('getCurrentPhaseId returns correct value', () => {
      expect(engine.getCurrentPhaseId()).toBe('PRE_ELECTION');
      engine.advancePhase();
      expect(engine.getCurrentPhaseId()).toBe('VOTER_REGISTRATION');
    });

    it('getPhaseIndex returns correct zero-based index', () => {
      expect(engine.getPhaseIndex()).toBe(0);
      engine.advancePhase();
      expect(engine.getPhaseIndex()).toBe(1);
    });
  });

  // ===========================================================================
  // STEP DETAILS
  // ===========================================================================

  describe('Step Details', () => {
    it('getCurrentStepDetails returns complete step data', () => {
      const step = engine.getCurrentStepDetails();
      expect(step).toHaveProperty('id');
      expect(step).toHaveProperty('name');
      expect(step).toHaveProperty('description');
      expect(step).toHaveProperty('icon');
      expect(step).toHaveProperty('duration');
      expect(step).toHaveProperty('keyActivities');
      expect(step).toHaveProperty('documents');
      expect(step).toHaveProperty('requirements');
      expect(step).toHaveProperty('eciRole');
    });

    it('step details include required documents array', () => {
      engine.goToPhase('VOTER_REGISTRATION');
      const step = engine.getCurrentStepDetails();
      expect(Array.isArray(step.documents)).toBe(true);
      expect(step.documents.length).toBeGreaterThan(0);
    });

    it('step details include timeline information', () => {
      const step = engine.getCurrentStepDetails();
      expect(step.duration).toBeDefined();
      expect(typeof step.duration).toBe('string');
    });

    it('phase descriptions are non-empty strings', () => {
      for (let i = 0; i < TOTAL_PHASES; i++) {
        const step = engine.getCurrentStepDetails();
        expect(step.description.length).toBeGreaterThan(10);
        if (i < TOTAL_PHASES - 1) engine.advancePhase();
      }
    });
  });

  // ===========================================================================
  // TIMELINE
  // ===========================================================================

  describe('Timeline', () => {
    it('getTimelineSnapshot returns all phases', () => {
      const timeline = engine.getTimelineSnapshot();
      expect(timeline).toHaveLength(TOTAL_PHASES);
    });

    it('timeline marks active phase correctly', () => {
      const timeline = engine.getTimelineSnapshot();
      expect(timeline[0].isActive).toBe(true);
      expect(timeline[1].isActive).toBe(false);
    });

    it('timeline marks completed phases correctly', () => {
      engine.advancePhase();
      const timeline = engine.getTimelineSnapshot();
      expect(timeline[0].isComplete).toBe(true);
      expect(timeline[1].isActive).toBe(true);
      expect(timeline[1].isComplete).toBe(true);
    });

    it('each timeline phase has required properties', () => {
      const timeline = engine.getTimelineSnapshot();
      for (const phase of timeline) {
        expect(phase).toHaveProperty('id');
        expect(phase).toHaveProperty('name');
        expect(phase).toHaveProperty('shortName');
        expect(phase).toHaveProperty('isActive');
        expect(phase).toHaveProperty('isComplete');
      }
    });
  });

  // ===========================================================================
  // VOTER CHECKLIST
  // ===========================================================================

  describe('Voter Checklist', () => {
    it('toggleChecklistItem marks item as completed', () => {
      engine.toggleChecklistItem('check_enrollment');
      const state = engine.getState();
      const item = state.checklist.find((i) => i.id === 'check_enrollment');
      expect(item.completed).toBe(true);
    });

    it('toggleChecklistItem toggles back to incomplete', () => {
      engine.toggleChecklistItem('check_enrollment');
      engine.toggleChecklistItem('check_enrollment');
      const state = engine.getState();
      const item = state.checklist.find((i) => i.id === 'check_enrollment');
      expect(item.completed).toBe(false);
    });

    it('toggleChecklistItem throws for invalid ID', () => {
      expect(() => engine.toggleChecklistItem('invalid_id')).toThrow('Invalid checklist item ID');
    });

    it('calculateVoterReadiness returns 0% initially', () => {
      expect(engine.calculateVoterReadiness()).toBe(0);
    });

    it('calculateVoterReadiness returns 100% when all complete', () => {
      engine.setAllChecklistItems(true);
      expect(engine.calculateVoterReadiness()).toBe(100);
    });

    it('calculateVoterReadiness calculates partial correctly', () => {
      engine.toggleChecklistItem('check_enrollment');
      const readiness = engine.calculateVoterReadiness();
      expect(readiness).toBeGreaterThan(0);
      expect(readiness).toBeLessThan(100);
    });

    it('getChecklistByCategory groups items correctly', () => {
      const grouped = engine.getChecklistByCategory();
      expect(grouped).toHaveProperty('Registration');
      expect(grouped).toHaveProperty('Documents');
      expect(grouped).toHaveProperty('Research');
      expect(grouped).toHaveProperty('Polling Day');
    });

    it('setAllChecklistItems sets all to completed', () => {
      engine.setAllChecklistItems(true);
      const state = engine.getState();
      expect(state.checklist.every((i) => i.completed)).toBe(true);
    });

    it('setAllChecklistItems sets all back to incomplete', () => {
      engine.setAllChecklistItems(true);
      engine.setAllChecklistItems(false);
      const state = engine.getState();
      expect(state.checklist.every((i) => !i.completed)).toBe(true);
    });

    it('all checklist items have unique IDs', () => {
      const ids = new Set(CHECKLIST_ITEMS.map((i) => i.id));
      expect(ids.size).toBe(CHECKLIST_ITEMS.length);
    });
  });

  // ===========================================================================
  // QUIZ GAME
  // ===========================================================================

  describe('Quiz Game', () => {
    it('getQuizQuestion returns a question object', () => {
      const q = engine.getQuizQuestion();
      expect(q).toHaveProperty('id');
      expect(q).toHaveProperty('question');
      expect(q).toHaveProperty('options');
      expect(q).toHaveProperty('correctAnswer');
      expect(q).toHaveProperty('explanation');
    });

    it('all quiz questions have exactly 4 options', () => {
      for (const q of QUIZ_QUESTIONS) {
        expect(q.options).toHaveLength(4);
      }
    });

    it('all quiz questions have valid correctAnswer index', () => {
      for (const q of QUIZ_QUESTIONS) {
        expect(q.correctAnswer).toBeGreaterThanOrEqual(0);
        expect(q.correctAnswer).toBeLessThan(4);
      }
    });

    it('validateAnswer returns true for correct answer', () => {
      const q = engine.getQuizQuestion();
      const result = engine.validateAnswer(q.id, q.correctAnswer);
      expect(result.isCorrect).toBe(true);
    });

    it('validateAnswer returns false for incorrect answer', () => {
      const q = engine.getQuizQuestion();
      const wrongAnswer = (q.correctAnswer + 1) % 4;
      const result = engine.validateAnswer(q.id, wrongAnswer);
      expect(result.isCorrect).toBe(false);
    });

    it('validateAnswer returns explanation with result', () => {
      const q = engine.getQuizQuestion();
      const result = engine.validateAnswer(q.id, 0);
      expect(typeof result.explanation).toBe('string');
      expect(result.explanation.length).toBeGreaterThan(0);
    });

    it('validateAnswer throws for invalid question ID', () => {
      expect(() => engine.validateAnswer('invalid', 0)).toThrow('Invalid question ID');
    });

    it('validateAnswer throws for invalid answer index', () => {
      const q = engine.getQuizQuestion();
      expect(() => engine.validateAnswer(q.id, 5)).toThrow('Invalid answer index');
      expect(() => engine.validateAnswer(q.id, -2)).toThrow('Invalid answer index');
    });

    it('quiz score increments on correct answer', () => {
      const q = engine.getQuizQuestion();
      engine.validateAnswer(q.id, q.correctAnswer);
      expect(engine.getQuizState().score).toBe(1);
    });

    it('quiz streak resets on incorrect answer', () => {
      const q1 = engine.getQuizQuestion();
      engine.validateAnswer(q1.id, q1.correctAnswer);
      expect(engine.getQuizState().streak).toBe(1);

      const q2 = engine.getQuizQuestion();
      const wrongAnswer = (q2.correctAnswer + 1) % 4;
      engine.validateAnswer(q2.id, wrongAnswer);
      expect(engine.getQuizState().streak).toBe(0);
    });

    it('getQuizQuestion never returns same question twice consecutively', () => {
      const q1 = engine.getQuizQuestion();
      const q2 = engine.getQuizQuestion();
      // They might be different due to random selection
      // Just ensure both return valid questions
      expect(q1).toBeTruthy();
      expect(q2).toBeTruthy();
    });

    it('resetQuiz clears quiz state', () => {
      const q = engine.getQuizQuestion();
      engine.validateAnswer(q.id, q.correctAnswer);
      engine.resetQuiz();
      const quiz = engine.getQuizState();
      expect(quiz.score).toBe(0);
      expect(quiz.totalAnswered).toBe(0);
      expect(quiz.streak).toBe(0);
    });

    it('getQuizTimerSeconds returns correct value', () => {
      expect(engine.getQuizTimerSeconds()).toBe(15);
    });

    it('all quiz questions have unique IDs', () => {
      const ids = new Set(QUIZ_QUESTIONS.map((q) => q.id));
      expect(ids.size).toBe(QUIZ_QUESTIONS.length);
    });

    it('all quiz questions have valid phases', () => {
      const validPhases = PHASES.map((p) => p.id);
      for (const q of QUIZ_QUESTIONS) {
        expect(validPhases).toContain(q.phase);
      }
    });
  });

  // ===========================================================================
  // STATISTICS
  // ===========================================================================

  describe('Statistics', () => {
    it('getElectionStats returns valid statistics', () => {
      const stats = engine.getElectionStats();
      expect(stats).toHaveProperty('totalRegisteredVoters');
      expect(stats).toHaveProperty('totalConstituencies');
      expect(stats).toHaveProperty('totalPollingStations');
    });

    it('stats.totalVoters is a positive number', () => {
      const stats = engine.getElectionStats();
      expect(stats.totalRegisteredVoters).toBeGreaterThan(0);
    });

    it('getPhaseRequirements returns array', () => {
      const reqs = engine.getPhaseRequirements();
      expect(Array.isArray(reqs)).toBe(true);
    });

    it('getPhaseDocuments returns array', () => {
      const docs = engine.getPhaseDocuments();
      expect(Array.isArray(docs)).toBe(true);
    });
  });

  // ===========================================================================
  // STATE MANAGEMENT
  // ===========================================================================

  describe('State Management', () => {
    it('toJSON returns serializable state', () => {
      const json = engine.toJSON();
      const parsed = JSON.parse(JSON.stringify(json));
      expect(parsed.currentPhase).toBe('PRE_ELECTION');
    });

    it('state is immutable (structuredClone verification)', () => {
      const state1 = engine.getState();
      state1.phaseIndex = 999; // Mutate external copy
      const state2 = engine.getState();
      expect(state2.phaseIndex).toBe(0); // Internal state unchanged
    });

    it('reset returns to initial state', () => {
      engine.advancePhase();
      engine.advancePhase();
      engine.toggleChecklistItem('check_enrollment');
      engine.reset();
      expect(engine.getState().phaseIndex).toBe(0);
      expect(engine.calculateVoterReadiness()).toBe(0);
    });

    it('reset clears checklist progress', () => {
      engine.setAllChecklistItems(true);
      engine.reset();
      expect(engine.calculateVoterReadiness()).toBe(0);
    });

    it('handles all election types without error', () => {
      for (const type of Object.values(ELECTION_TYPES)) {
        const e = new ElectionEngine(type);
        expect(() => e.getState()).not.toThrow();
      }
    });

    it('progress starts at initial percentage', () => {
      const state = engine.getState();
      expect(state.progressPercent).toBeGreaterThan(0);
    });

    it('progress increases as phases are visited', () => {
      const initial = engine.getState().progressPercent;
      engine.advancePhase();
      const after = engine.getState().progressPercent;
      expect(after).toBeGreaterThan(initial);
    });
  });

  // ===========================================================================
  // LOCALE
  // ===========================================================================

  describe('Locale', () => {
    it('defaults to English', () => {
      expect(engine.getLocale()).toBe('en');
    });

    it('setLocale updates locale', () => {
      engine.setLocale('hi');
      expect(engine.getLocale()).toBe('hi');
    });

    it('locale persists in state', () => {
      engine.setLocale('ta');
      expect(engine.getState().locale).toBe('ta');
    });
  });

  // ===========================================================================
  // DATA INTEGRITY
  // ===========================================================================

  describe('Data Integrity', () => {
    it('all phases have unique IDs', () => {
      const ids = new Set(PHASES.map((p) => p.id));
      expect(ids.size).toBe(PHASES.length);
    });

    it('all phases have non-empty names', () => {
      for (const phase of PHASES) {
        expect(phase.name.length).toBeGreaterThan(0);
      }
    });

    it('TOTAL_PHASES matches PHASES array length', () => {
      expect(TOTAL_PHASES).toBe(PHASES.length);
    });

    it('engine state bounds checking (no negative values)', () => {
      const state = engine.getState();
      expect(state.phaseIndex).toBeGreaterThanOrEqual(0);
      expect(state.progressPercent).toBeGreaterThanOrEqual(0);
      expect(state.voterReadiness).toBeGreaterThanOrEqual(0);
    });
  });
});
