/**
 * @fileoverview Google Gemini AI integration service for the VOTE assistant.
 * Provides context-aware election education responses using Gemini 2.0 Flash.
 * Falls back to mock responses when no API key is configured.
 *
 * @module services/GeminiService
 * @author VOTE Team
 * @version 1.0.0
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import {
  GEMINI_SYSTEM_PROMPT,
  MOCK_RESPONSE_KEYWORDS,
  MOCK_RESPONSES,
  MAX_INPUT_LENGTH,
  RATE_LIMIT_MS,
} from '../constants/index.js';
import { sanitizeInput } from '../utils/sanitizers.js';
import Logger from '../utils/logger.js';

// =============================================================================
// GEMINI SERVICE
// =============================================================================

/**
 * Service for interacting with Google Gemini AI.
 * Provides election-related conversational AI with context-aware prompting.
 *
 * @class
 * @example
 * const service = new GeminiService();
 * const response = await service.ask('How do I register to vote?', engineState);
 */
class GeminiService {
  /**
   * Creates a new GeminiService instance.
   * Initializes the Gemini API client if an API key is available.
   *
   * @param {string} [apiKey] - Google Gemini API key. Falls back to env variable.
   */
  constructor(apiKey) {
    const key = apiKey || (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GEMINI_API_KEY) || '';

    /** @private @type {boolean} */
    this._isMockMode = !key || key === 'your_gemini_api_key_here';

    /** @private @type {GoogleGenerativeAI|null} */
    this._genAI = null;

    /** @private @type {Object|null} */
    this._model = null;

    /** @private @type {number} */
    this._lastRequestTime = 0;

    if (!this._isMockMode) {
      try {
        this._genAI = new GoogleGenerativeAI(key);
        this._model = this._genAI.getGenerativeModel({
          model: 'gemini-2.0-flash',
        });
      } catch (error) {
        Logger.warn('[GeminiService] Failed to initialize Gemini API, using mock mode:', error.message);
        this._isMockMode = true;
      }
    }
  }

  /**
   * Returns whether the service is running in mock mode.
   *
   * @returns {boolean} True if no API key is configured
   */
  isMockMode() {
    return this._isMockMode;
  }

  /**
   * Sanitizes user input to prevent XSS and injection attacks.
   * Static method for reuse across the application.
   *
   * @static
   * @param {*} input - Raw user input
   * @returns {string} Sanitized string
   *
   * @example
   * GeminiService.sanitizeInput('<script>alert("xss")</script>');
   * // Returns: 'alertxss'
   */
  static sanitizeInput(input) {
    return sanitizeInput(input);
  }

  /**
   * Sends a question to Gemini AI with election engine context.
   * Respects rate limiting and falls back to mock responses if needed.
   *
   * @param {string} rawInput - The user's question (will be sanitized)
   * @param {Object} engineState - Current ElectionEngine state for context
   * @returns {Promise<string>} AI-generated response text
   *
   * @example
   * const response = await service.ask('How do I register?', engine.getState());
   * // response => '📝 Voter Registration Guide:...'
   */
  async ask(rawInput, engineState) {
    const input = sanitizeInput(rawInput);

    if (!input || input.trim().length === 0) {
      return MOCK_RESPONSES.default;
    }

    // Rate limiting
    const now = Date.now();
    const elapsed = now - this._lastRequestTime;

    if (elapsed < RATE_LIMIT_MS) {
      const waitMs = RATE_LIMIT_MS - elapsed;
      await new Promise((resolve) => setTimeout(resolve, waitMs));
    }

    this._lastRequestTime = Date.now();

    // Use mock mode if no API key
    if (this._isMockMode) {
      return this._getMockResponse(input);
    }

    // Build context-aware prompt
    try {
      const prompt = this._buildPrompt(input, engineState);
      const result = await this._model.generateContent(prompt);
      const response = result.response;
      const text = response.text();

      return text || MOCK_RESPONSES.default;
    } catch (error) {
      Logger.error('[GeminiService] API error:', error.message);
      return this._getMockResponse(input);
    }
  }

  /**
   * Builds a context-rich prompt for Gemini API.
   *
   * @private
   * @param {string} input - Sanitized user input
   * @param {Object} engineState - Current election engine state
   * @returns {string} Complete prompt with system instructions and context
   */
  _buildPrompt(input, engineState) {
    const state = engineState || {};

    const systemPrompt = GEMINI_SYSTEM_PROMPT
      .replace('{electionType}', state.electionTypeLabel || 'General Election')
      .replace('{currentPhase}', state.currentStep?.name || 'Unknown')
      .replace('{phaseIndex}', String((state.phaseIndex || 0) + 1))
      .replace('{totalPhases}', String(state.totalPhases || 7))
      .replace('{currentStepName}', state.currentStep?.name || 'Unknown')
      .replace('{voterReadiness}', String(state.voterReadiness || 0))
      .replace('{pendingItems}', String(
        state.checklist ? state.checklist.filter((i) => !i.completed).length : 12
      ));

    return `${systemPrompt}\n\nUSER QUESTION: ${input}`;
  }

  /**
   * Returns a mock response based on keyword matching.
   * Used when no API key is configured or when the API call fails.
   *
   * @private
   * @param {string} input - Sanitized user input
   * @returns {string} Mock response text
   */
  _getMockResponse(input) {
    const lowerInput = input.toLowerCase();

    // Check each category's keywords
    for (const [category, keywords] of Object.entries(MOCK_RESPONSE_KEYWORDS)) {
      for (const keyword of keywords) {
        if (lowerInput.includes(keyword)) {
          return MOCK_RESPONSES[category] || MOCK_RESPONSES.default;
        }
      }
    }

    return MOCK_RESPONSES.default;
  }
}

export default GeminiService;
