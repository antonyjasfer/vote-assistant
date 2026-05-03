/**
 * @fileoverview Firebase integration service for Analytics, Performance Monitoring,
 * and Remote Config. Supports demo mode when no Firebase credentials are configured.
 *
 * @module services/FirebaseService
 * @author VOTE Team
 * @version 1.0.0
 */

import { REMOTE_CONFIG_DEFAULTS, ANALYTICS_EVENTS } from '../constants/index.js';
import Logger from '../utils/logger.js';

// =============================================================================
// FIREBASE SERVICE
// =============================================================================

/**
 * Unified Firebase service for Analytics, Performance, and Remote Config.
 * Loads Firebase SDK dynamically (code splitting) to minimize bundle size.
 * Falls back to no-op demo mode when credentials are not configured.
 *
 * @class
 * @example
 * const firebase = new FirebaseService();
 * await firebase.initialize();
 * firebase.trackEvent(ANALYTICS_EVENTS.PAGE_VIEW, { page: '/home' });
 */
class FirebaseService {
  /**
   * Creates a new FirebaseService instance.
   */
  constructor() {
    /** @private @type {boolean} */
    this._initialized = false;

    /** @private @type {boolean} */
    this._isDemoMode = true;

    /** @private @type {Object|null} */
    this._app = null;

    /** @private @type {Object|null} */
    this._analytics = null;

    /** @private @type {Object|null} */
    this._performance = null;

    /** @private @type {Object|null} */
    this._remoteConfig = null;

    /** @private @type {Object<string, *>} */
    this._configValues = { ...REMOTE_CONFIG_DEFAULTS };

    /** @private @type {Map<string, Object>} */
    this._activeTraces = new Map();
  }

  /**
   * Initializes Firebase services using dynamic imports for code splitting.
   * If no API key is found in environment variables, runs in demo mode.
   *
   * @returns {Promise<boolean>} True if initialization succeeded
   *
   * @example
   * const service = new FirebaseService();
   * const isLive = await service.initialize();
   * // isLive => true (Firebase active) or false (Demo mode)
   */
  async initialize() {
    if (this._initialized) return !this._isDemoMode;

    const apiKey = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_FIREBASE_API_KEY) || '';

    if (!apiKey || apiKey === 'your_firebase_api_key_here') {
      Logger.info('[FirebaseService] No API key found. Running in demo mode.');
      this._isDemoMode = true;
      this._initialized = true;
      return false;
    }

    try {
      // Dynamic imports for code splitting — Firebase SDK is heavy
      const { initializeApp } = await import('firebase/app');
      const { getAnalytics, logEvent } = await import('firebase/analytics');
      const { getPerformance, trace } = await import('firebase/performance');
      const { getRemoteConfig, fetchAndActivate, getValue } = await import('firebase/remote-config');

      const firebaseConfig = {
        apiKey,
        authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
        projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
        storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
        messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
        appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
        measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || '',
      };

      this._app = initializeApp(firebaseConfig);

      // Analytics
      try {
        this._analytics = getAnalytics(this._app);
        this._logEvent = logEvent;
      } catch (e) {
        Logger.warn('[FirebaseService] Analytics init failed:', e.message);
      }

      // Performance Monitoring
      try {
        this._performance = getPerformance(this._app);
        this._traceFactory = trace;
      } catch (e) {
        Logger.warn('[FirebaseService] Performance init failed:', e.message);
      }

      // Remote Config
      try {
        this._remoteConfig = getRemoteConfig(this._app);
        this._remoteConfig.settings = {
          minimumFetchIntervalMillis: 3600000, // 1 hour
        };
        this._remoteConfig.defaultConfig = REMOTE_CONFIG_DEFAULTS;
        this._getValue = getValue;

        await fetchAndActivate(this._remoteConfig);
        this._loadConfigValues();
      } catch (e) {
        Logger.warn('[FirebaseService] Remote Config init failed:', e.message);
      }

      this._isDemoMode = false;
      this._initialized = true;
      Logger.info('[FirebaseService] Initialized with live Firebase services.');
      return true;
    } catch (error) {
      Logger.error('[FirebaseService] Initialization failed:', error.message);
      this._isDemoMode = true;
      this._initialized = true;
      return false;
    }
  }

  /**
   * Returns whether the service is running in demo mode.
   *
   * @returns {boolean} True if using demo/mock mode
   */
  isDemoMode() {
    return this._isDemoMode;
  }

  /**
   * Returns whether the service has been initialized.
   *
   * @returns {boolean} True if initialize() has been called
   */
  isInitialized() {
    return this._initialized;
  }

  // ===========================================================================
  // ANALYTICS
  // ===========================================================================

  /**
   * Tracks a custom analytics event to Firebase Analytics.
   * No-op in demo mode (does not throw).
   *
   * @param {string} eventName - Event name from ANALYTICS_EVENTS
   * @param {Object} [params={}] - Event parameters
   *
   * @example
   * service.trackEvent(ANALYTICS_EVENTS.PHASE_VIEWED, {
   *   phase_name: 'Voter Registration',
   *   phase_index: 1,
   * });
   */
  trackEvent(eventName, params = {}) {
    if (this._isDemoMode || !this._analytics) {
      return;
    }

    try {
      this._logEvent(this._analytics, eventName, {
        ...params,
        timestamp: Date.now(),
      });
    } catch (error) {
      Logger.warn('[FirebaseService] trackEvent failed:', error.message);
    }
  }

  // ===========================================================================
  // PERFORMANCE MONITORING
  // ===========================================================================

  /**
   * Starts a custom performance trace.
   *
   * @param {string} traceName - Name of the performance trace
   * @param {Object} [attributes={}] - Custom trace attributes
   * @returns {boolean} True if the trace was started successfully
   *
   * @example
   * service.startTrace('gemini_response_time', { phase: 'registration' });
   */
  startTrace(traceName, attributes = {}) {
    if (this._isDemoMode || !this._performance) {
      return false;
    }

    try {
      const traceInstance = this._traceFactory(this._performance, traceName);

      for (const [key, value] of Object.entries(attributes)) {
        traceInstance.putAttribute(key, String(value));
      }

      traceInstance.start();
      this._activeTraces.set(traceName, traceInstance);
      return true;
    } catch (error) {
      Logger.warn('[FirebaseService] startTrace failed:', error.message);
      return false;
    }
  }

  /**
   * Stops a running performance trace.
   *
   * @param {string} traceName - Name of the trace to stop
   * @returns {boolean} True if the trace was stopped successfully
   *
   * @example
   * service.stopTrace('gemini_response_time');
   */
  stopTrace(traceName) {
    if (this._isDemoMode) return false;

    const traceInstance = this._activeTraces.get(traceName);
    if (!traceInstance) return false;

    try {
      traceInstance.stop();
      this._activeTraces.delete(traceName);
      return true;
    } catch (error) {
      Logger.warn('[FirebaseService] stopTrace failed:', error.message);
      return false;
    }
  }

  // ===========================================================================
  // REMOTE CONFIG
  // ===========================================================================

  /**
   * Gets a Remote Config value by key.
   * Returns default value in demo mode.
   *
   * @param {string} key - Remote Config parameter key
   * @returns {*} The config value or its default
   *
   * @example
   * const quizEnabled = service.getConfigValue('enable_quiz'); // true
   * const temperature = service.getConfigValue('ai_temperature'); // 0.7
   */
  getConfigValue(key) {
    return this._configValues[key] ?? REMOTE_CONFIG_DEFAULTS[key] ?? null;
  }

  /**
   * Returns all current Remote Config values.
   *
   * @returns {Object<string, *>} All config key-value pairs
   */
  getAllConfigValues() {
    return { ...this._configValues };
  }

  /**
   * Loads values from Remote Config into local cache.
   *
   * @private
   */
  _loadConfigValues() {
    if (!this._remoteConfig || !this._getValue) return;

    try {
      for (const key of Object.keys(REMOTE_CONFIG_DEFAULTS)) {
        const val = this._getValue(this._remoteConfig, key);
        const defaultVal = REMOTE_CONFIG_DEFAULTS[key];

        if (typeof defaultVal === 'boolean') {
          this._configValues[key] = val.asBoolean();
        } else if (typeof defaultVal === 'number') {
          this._configValues[key] = val.asNumber();
        } else {
          this._configValues[key] = val.asString();
        }
      }
    } catch (error) {
      Logger.warn('[FirebaseService] Config loading failed, using defaults:', error.message);
    }
  }
}

export default FirebaseService;
