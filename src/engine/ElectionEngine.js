/**
 * @fileoverview ElectionEngine — Core simulation engine for the VOTE assistant.
 * Models the complete Indian democratic election lifecycle as a state machine
 * with 7 phases, voter readiness tracking, quiz game logic, and real-time
 * statistics simulation.
 *
 * Architecture: All state mutations return new objects via structuredClone
 * to ensure immutability and predictable React re-renders.
 *
 * @module engine/ElectionEngine
 * @author VOTE Team
 * @version 1.0.0
 */

import {
  PHASES,
  TOTAL_PHASES,
  ELECTION_TYPES,
  ELECTION_TYPE_LABELS,
  CHECKLIST_ITEMS,
  CHECKLIST_CATEGORIES,
  QUIZ_QUESTIONS,
  QUIZ_TIMER_SECONDS,
  ELECTION_STATS,
} from '../constants/index.js';

// =============================================================================
// TYPE DEFINITIONS
// =============================================================================

/**
 * @typedef {Object} PhaseState
 * @property {string} id - Phase identifier
 * @property {string} name - Display name
 * @property {boolean} isActive - Currently active phase
 * @property {boolean} isComplete - Phase has been viewed/completed
 */

/**
 * @typedef {Object} StepDetails
 * @property {string} id - Step identifier
 * @property {string} name - Step display name
 * @property {string} description - Detailed description
 * @property {string} icon - Emoji icon
 * @property {string} duration - Duration string
 * @property {string[]} keyActivities - Activities list
 * @property {string[]} documents - Required documents
 * @property {string[]} requirements - Voter requirements
 * @property {string} eciRole - ECI's role in this phase
 */

/**
 * @typedef {Object} ChecklistState
 * @property {string} id - Item identifier
 * @property {string} label - Display label
 * @property {string} description - Detailed description
 * @property {string} category - Category grouping
 * @property {string} link - Helpful URL
 * @property {boolean} completed - Completion status
 */

/**
 * @typedef {Object} QuizState
 * @property {number} currentQuestionIndex - Current question in session
 * @property {number} score - Correct answers count
 * @property {number} totalAnswered - Total questions answered
 * @property {number} streak - Current correct answer streak
 * @property {string|null} lastAnswerCorrect - Result of last answer
 */

/**
 * @typedef {Object} ElectionState
 * @property {string} electionType - Type of election
 * @property {string} electionTypeLabel - Human-readable type label
 * @property {string} currentPhase - Current phase ID
 * @property {number} phaseIndex - Current phase index (0-based)
 * @property {number} totalPhases - Total number of phases
 * @property {number} progressPercent - Overall progress percentage
 * @property {StepDetails} currentStep - Current step details
 * @property {PhaseState[]} timeline - All phases with status
 * @property {ChecklistState[]} checklist - Voter readiness items
 * @property {number} voterReadiness - Checklist completion percentage
 * @property {QuizState} quiz - Quiz game state
 * @property {Object} stats - Election statistics
 * @property {string} locale - Current language code
 */

// =============================================================================
// ELECTION ENGINE CLASS
// =============================================================================

/**
 * Core election simulation engine.
 * Manages election phases, voter checklist, quiz game, and statistics.
 * All state is immutable — methods return new state snapshots.
 *
 * @class
 * @example
 * const engine = new ElectionEngine('LOK_SABHA');
 * const state = engine.getState();
 * console.log(state.currentPhase); // 'PRE_ELECTION'
 *
 * engine.advancePhase();
 * console.log(engine.getState().currentPhase); // 'VOTER_REGISTRATION'
 */
class ElectionEngine {
  /**
   * Creates a new ElectionEngine instance.
   *
   * @param {string} [electionType='LOK_SABHA'] - The type of election to simulate
   * @throws {Error} If electionType is not a valid ELECTION_TYPES value
   *
   * @example
   * const engine = new ElectionEngine('LOK_SABHA');
   * const stateEngine = new ElectionEngine('VIDHAN_SABHA');
   */
  constructor(electionType = ELECTION_TYPES.LOK_SABHA) {
    if (!Object.values(ELECTION_TYPES).includes(electionType)) {
      throw new Error(
        `Invalid election type: "${electionType}". Valid types: ${Object.values(ELECTION_TYPES).join(', ')}`
      );
    }

    /** @private @type {string} */
    this._electionType = electionType;

    /** @private @type {number} */
    this._phaseIndex = 0;

    /** @private @type {ChecklistState[]} */
    this._checklist = structuredClone(CHECKLIST_ITEMS);

    /** @private @type {QuizState} */
    this._quiz = {
      currentQuestionIndex: 0,
      score: 0,
      totalAnswered: 0,
      streak: 0,
      lastAnswerCorrect: null,
    };

    /** @private @type {Set<string>} */
    this._usedQuestionIds = new Set();

    /** @private @type {string} */
    this._locale = 'en';

    /** @private @type {boolean[]} */
    this._phaseVisited = new Array(TOTAL_PHASES).fill(false);
    this._phaseVisited[0] = true;
  }

  // ===========================================================================
  // STATE ACCESS
  // ===========================================================================

  /**
   * Returns the complete, immutable state snapshot of the engine.
   * Uses structuredClone to prevent external mutation.
   *
   * @returns {ElectionState} Deep-cloned state object
   *
   * @example
   * const state = engine.getState();
   * console.log(state.currentPhase); // 'PRE_ELECTION'
   * console.log(state.progressPercent); // 14.28
   */
  getState() {
    const currentPhase = PHASES[this._phaseIndex];
    const completedCount = this._checklist.filter((item) => item.completed).length;
    const totalCount = this._checklist.length;

    return structuredClone({
      electionType: this._electionType,
      electionTypeLabel: ELECTION_TYPE_LABELS[this._electionType],
      currentPhase: currentPhase.id,
      phaseIndex: this._phaseIndex,
      totalPhases: TOTAL_PHASES,
      progressPercent: this._calculateProgress(),
      currentStep: this._buildStepDetails(currentPhase),
      timeline: this._buildTimeline(),
      checklist: this._checklist,
      voterReadiness: totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0,
      quiz: { ...this._quiz },
      stats: this._buildStats(),
      locale: this._locale,
    });
  }

  /**
   * Returns the current phase ID.
   *
   * @returns {string} Current phase identifier
   */
  getCurrentPhaseId() {
    return PHASES[this._phaseIndex].id;
  }

  /**
   * Returns the current phase index (0-based).
   *
   * @returns {number} Zero-based phase index
   */
  getPhaseIndex() {
    return this._phaseIndex;
  }

  /**
   * Returns the current election type.
   *
   * @returns {string} Election type identifier
   */
  getElectionType() {
    return this._electionType;
  }

  // ===========================================================================
  // PHASE NAVIGATION
  // ===========================================================================

  /**
   * Advances the election to the next phase.
   * Marks the current phase as visited and moves to the next.
   *
   * @returns {ElectionState} Updated state snapshot
   * @throws {Error} If already at the final phase
   *
   * @example
   * engine.advancePhase();
   * console.log(engine.getState().currentPhase); // 'VOTER_REGISTRATION'
   */
  advancePhase() {
    if (this._phaseIndex >= TOTAL_PHASES - 1) {
      throw new Error('Cannot advance beyond the final phase (POST_ELECTION).');
    }

    this._phaseIndex += 1;
    this._phaseVisited[this._phaseIndex] = true;

    return this.getState();
  }

  /**
   * Moves to the previous phase.
   *
   * @returns {ElectionState} Updated state snapshot
   * @throws {Error} If already at the first phase
   *
   * @example
   * engine.goToPhase('CAMPAIGN_PERIOD');
   * engine.previousPhase();
   * console.log(engine.getState().currentPhase); // 'VOTER_REGISTRATION'
   */
  previousPhase() {
    if (this._phaseIndex <= 0) {
      throw new Error('Cannot go before the first phase (PRE_ELECTION).');
    }

    this._phaseIndex -= 1;
    this._phaseVisited[this._phaseIndex] = true;

    return this.getState();
  }

  /**
   * Jumps directly to a specific phase by ID.
   *
   * @param {string} phaseId - The phase ID to navigate to
   * @returns {ElectionState} Updated state snapshot
   * @throws {Error} If phaseId is not valid
   *
   * @example
   * engine.goToPhase('POLLING_DAY');
   * console.log(engine.getState().phaseIndex); // 3
   */
  goToPhase(phaseId) {
    const targetIndex = PHASES.findIndex((p) => p.id === phaseId);

    if (targetIndex === -1) {
      throw new Error(
        `Invalid phase ID: "${phaseId}". Valid phases: ${PHASES.map((p) => p.id).join(', ')}`
      );
    }

    this._phaseIndex = targetIndex;
    this._phaseVisited[targetIndex] = true;

    return this.getState();
  }

  /**
   * Returns detailed information about the current step/phase.
   *
   * @returns {StepDetails} Complete step details with documents and requirements
   *
   * @example
   * const step = engine.getCurrentStepDetails();
   * console.log(step.name); // 'Pre-Election Preparation'
   * console.log(step.documents); // []
   */
  getCurrentStepDetails() {
    return structuredClone(this._buildStepDetails(PHASES[this._phaseIndex]));
  }

  /**
   * Returns the full timeline with phase statuses.
   *
   * @returns {PhaseState[]} Array of all phases with active/complete status
   *
   * @example
   * const timeline = engine.getTimelineSnapshot();
   * console.log(timeline[0].isActive); // true
   * console.log(timeline[0].isComplete); // true
   */
  getTimelineSnapshot() {
    return structuredClone(this._buildTimeline());
  }

  // ===========================================================================
  // VOTER CHECKLIST
  // ===========================================================================

  /**
   * Toggles a checklist item's completion status.
   *
   * @param {string} itemId - The ID of the checklist item to toggle
   * @returns {ChecklistState[]} Updated checklist array
   * @throws {Error} If itemId is not found
   *
   * @example
   * engine.toggleChecklistItem('check_enrollment');
   * const state = engine.getState();
   * console.log(state.checklist[0].completed); // true
   */
  toggleChecklistItem(itemId) {
    const item = this._checklist.find((i) => i.id === itemId);

    if (!item) {
      throw new Error(
        `Invalid checklist item ID: "${itemId}". Valid IDs: ${this._checklist.map((i) => i.id).join(', ')}`
      );
    }

    item.completed = !item.completed;

    return structuredClone(this._checklist);
  }

  /**
   * Calculates the voter readiness percentage based on completed checklist items.
   *
   * @returns {number} Percentage of checklist items completed (0–100)
   *
   * @example
   * console.log(engine.calculateVoterReadiness()); // 0
   * engine.toggleChecklistItem('check_enrollment');
   * console.log(engine.calculateVoterReadiness()); // 8 (1/12 ≈ 8.33 → 8)
   */
  calculateVoterReadiness() {
    const total = this._checklist.length;
    if (total === 0) return 0;

    const completed = this._checklist.filter((i) => i.completed).length;
    return Math.round((completed / total) * 100);
  }

  /**
   * Returns checklist items grouped by category.
   *
   * @returns {Object<string, ChecklistState[]>} Items grouped by category name
   *
   * @example
   * const grouped = engine.getChecklistByCategory();
   * console.log(grouped['Registration'].length); // 3
   */
  getChecklistByCategory() {
    const grouped = {};

    for (const category of CHECKLIST_CATEGORIES) {
      grouped[category] = this._checklist.filter((item) => item.category === category);
    }

    return structuredClone(grouped);
  }

  /**
   * Sets the completion status of all checklist items.
   *
   * @param {boolean} completed - Whether to mark all as completed or not
   * @returns {ChecklistState[]} Updated checklist
   *
   * @example
   * engine.setAllChecklistItems(true);
   * console.log(engine.calculateVoterReadiness()); // 100
   */
  setAllChecklistItems(completed) {
    for (const item of this._checklist) {
      item.completed = Boolean(completed);
    }
    return structuredClone(this._checklist);
  }

  // ===========================================================================
  // QUIZ GAME
  // ===========================================================================

  /**
   * Gets a quiz question relevant to the current phase.
   * Avoids repeating recently used questions.
   *
   * @param {string} [difficulty] - Optional difficulty filter ('easy', 'medium', 'hard')
   * @returns {Object|null} Quiz question object, or null if all questions exhausted
   *
   * @example
   * const question = engine.getQuizQuestion();
   * console.log(question.question); // 'What is the minimum age...'
   * console.log(question.options.length); // 4
   */
  getQuizQuestion(difficulty) {
    const currentPhaseId = PHASES[this._phaseIndex].id;

    // First try phase-relevant questions, then any questions
    let available = QUIZ_QUESTIONS.filter(
      (q) => !this._usedQuestionIds.has(q.id) && q.phase === currentPhaseId
    );

    if (difficulty) {
      available = available.filter((q) => q.difficulty === difficulty);
    }

    // Fall back to any unused question
    if (available.length === 0) {
      available = QUIZ_QUESTIONS.filter((q) => !this._usedQuestionIds.has(q.id));
      if (difficulty) {
        available = available.filter((q) => q.difficulty === difficulty);
      }
    }

    // If all questions used, reset
    if (available.length === 0) {
      this._usedQuestionIds.clear();
      available = difficulty
        ? QUIZ_QUESTIONS.filter((q) => q.difficulty === difficulty)
        : [...QUIZ_QUESTIONS];
    }

    // Pick a random question from available pool
    const randomIndex = Math.floor(Math.random() * available.length);
    const question = available[randomIndex];

    this._usedQuestionIds.add(question.id);

    return structuredClone(question);
  }

  /**
   * Validates a quiz answer and updates the quiz state.
   *
   * @param {string} questionId - The question ID being answered
   * @param {number} selectedAnswer - Zero-based index of the selected answer
   * @returns {Object} Result object with isCorrect, explanation, and updated quiz state
   * @throws {Error} If questionId is invalid or selectedAnswer is out of range
   *
   * @example
   * const question = engine.getQuizQuestion();
   * const result = engine.validateAnswer(question.id, 1);
   * console.log(result.isCorrect); // true or false
   * console.log(result.explanation); // 'Article 326...'
   */
  validateAnswer(questionId, selectedAnswer) {
    const question = QUIZ_QUESTIONS.find((q) => q.id === questionId);

    if (!question) {
      throw new Error(`Invalid question ID: "${questionId}".`);
    }

    if (selectedAnswer < 0 || selectedAnswer >= question.options.length) {
      throw new Error(
        `Invalid answer index: ${selectedAnswer}. Must be 0–${question.options.length - 1}.`
      );
    }

    const isCorrect = selectedAnswer === question.correctAnswer;

    this._quiz.totalAnswered += 1;

    if (isCorrect) {
      this._quiz.score += 1;
      this._quiz.streak += 1;
    } else {
      this._quiz.streak = 0;
    }

    this._quiz.lastAnswerCorrect = isCorrect;

    return {
      isCorrect,
      correctAnswer: question.correctAnswer,
      correctAnswerText: question.options[question.correctAnswer],
      explanation: question.explanation,
      quiz: structuredClone(this._quiz),
    };
  }

  /**
   * Returns the current quiz score and statistics.
   *
   * @returns {QuizState} Current quiz state
   */
  getQuizState() {
    return structuredClone(this._quiz);
  }

  /**
   * Returns the quiz timer duration in seconds.
   *
   * @returns {number} Timer seconds per question
   */
  getQuizTimerSeconds() {
    return QUIZ_TIMER_SECONDS;
  }

  /**
   * Resets the quiz state to initial values.
   *
   * @returns {QuizState} Reset quiz state
   */
  resetQuiz() {
    this._quiz = {
      currentQuestionIndex: 0,
      score: 0,
      totalAnswered: 0,
      streak: 0,
      lastAnswerCorrect: null,
    };
    this._usedQuestionIds.clear();

    return structuredClone(this._quiz);
  }

  // ===========================================================================
  // STATISTICS
  // ===========================================================================

  /**
   * Returns simulated election statistics with dynamic values.
   *
   * @returns {Object} Statistics object with formatted numbers
   *
   * @example
   * const stats = engine.getElectionStats();
   * console.log(stats.totalRegisteredVoters); // 968000000
   */
  getElectionStats() {
    return structuredClone(this._buildStats());
  }

  /**
   * Returns phase-specific requirements for the voter.
   *
   * @returns {string[]} Array of requirement strings for the current phase
   */
  getPhaseRequirements() {
    return structuredClone(PHASES[this._phaseIndex].requirements);
  }

  /**
   * Returns documents needed for the current phase.
   *
   * @returns {string[]} Array of document strings
   */
  getPhaseDocuments() {
    return structuredClone(PHASES[this._phaseIndex].documents);
  }

  // ===========================================================================
  // LOCALE
  // ===========================================================================

  /**
   * Sets the application locale.
   *
   * @param {string} locale - ISO language code
   * @returns {string} The new locale
   */
  setLocale(locale) {
    this._locale = locale;
    return this._locale;
  }

  /**
   * Returns the current locale.
   *
   * @returns {string} Current ISO language code
   */
  getLocale() {
    return this._locale;
  }

  // ===========================================================================
  // SERIALIZATION
  // ===========================================================================

  /**
   * Returns a JSON-serializable representation of the engine state.
   * Useful for localStorage persistence or debugging.
   *
   * @returns {ElectionState} Serializable state object
   */
  toJSON() {
    return this.getState();
  }

  /**
   * Resets the engine to its initial state.
   * Clears all progress including phase, checklist, and quiz.
   *
   * @returns {ElectionState} Fresh initial state
   *
   * @example
   * engine.advancePhase();
   * engine.toggleChecklistItem('check_enrollment');
   * engine.reset();
   * console.log(engine.getState().phaseIndex); // 0
   * console.log(engine.calculateVoterReadiness()); // 0
   */
  reset() {
    this._phaseIndex = 0;
    this._checklist = structuredClone(CHECKLIST_ITEMS);
    this._quiz = {
      currentQuestionIndex: 0,
      score: 0,
      totalAnswered: 0,
      streak: 0,
      lastAnswerCorrect: null,
    };
    this._usedQuestionIds.clear();
    this._phaseVisited = new Array(TOTAL_PHASES).fill(false);
    this._phaseVisited[0] = true;

    return this.getState();
  }

  // ===========================================================================
  // PRIVATE HELPER METHODS
  // ===========================================================================

  /**
   * Calculates overall progress percentage based on visited phases.
   *
   * @private
   * @returns {number} Progress percentage (0–100)
   */
  _calculateProgress() {
    const visitedCount = this._phaseVisited.filter(Boolean).length;
    return Math.round((visitedCount / TOTAL_PHASES) * 100);
  }

  /**
   * Builds step details for a given phase.
   *
   * @private
   * @param {Object} phase - Phase data from constants
   * @returns {StepDetails} Formatted step details
   */
  _buildStepDetails(phase) {
    return {
      id: phase.id,
      name: phase.name,
      shortName: phase.shortName,
      description: phase.description,
      icon: phase.icon,
      duration: phase.duration,
      keyActivities: phase.keyActivities,
      documents: phase.documents,
      requirements: phase.requirements,
      eciRole: phase.eciRole,
    };
  }

  /**
   * Builds the timeline array with active/complete status for each phase.
   *
   * @private
   * @returns {PhaseState[]} Timeline phases with status flags
   */
  _buildTimeline() {
    return PHASES.map((phase, index) => ({
      id: phase.id,
      name: phase.name,
      shortName: phase.shortName,
      icon: phase.icon,
      duration: phase.duration,
      index,
      isActive: index === this._phaseIndex,
      isComplete: this._phaseVisited[index],
      isFuture: index > this._phaseIndex && !this._phaseVisited[index],
    }));
  }

  /**
   * Builds election statistics with simulated dynamic values.
   *
   * @private
   * @returns {Object} Statistics object
   */
  _buildStats() {
    const phase = PHASES[this._phaseIndex];
    const baseStats = { ...ELECTION_STATS };

    // Add phase-specific context
    return {
      ...baseStats,
      currentPhase: phase.name,
      currentPhaseIndex: this._phaseIndex + 1,
      totalPhases: TOTAL_PHASES,
      phasesCompleted: this._phaseVisited.filter(Boolean).length,
      voterReadiness: this.calculateVoterReadiness(),
      quizScore: this._quiz.score,
      quizTotal: this._quiz.totalAnswered,
    };
  }
}

export default ElectionEngine;
