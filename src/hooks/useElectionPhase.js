/**
 * @fileoverview Custom React hook for managing election phase state.
 * Provides phase navigation, state access, and analytics integration.
 *
 * @module hooks/useElectionPhase
 * @author VOTE Team
 * @version 1.0.0
 */

import { useState, useCallback, useMemo } from 'react';

/**
 * Custom hook for managing the election phase lifecycle.
 * Wraps ElectionEngine state and provides memoized callbacks for React.
 *
 * @param {import('../engine/ElectionEngine.js').default} engine - ElectionEngine instance
 * @returns {Object} Phase state and navigation methods
 *
 * @example
 * const { state, advance, goTo, previous } = useElectionPhase(engine);
 * // state.currentPhase => 'PRE_ELECTION'
 */
export function useElectionPhase(engine) {
  const [state, setState] = useState(() => engine.getState());

  /**
   * Advances to the next election phase.
   * No-op if already at the final phase.
   */
  const advance = useCallback(() => {
    try {
      const newState = engine.advancePhase();
      setState(newState);
      return newState;
    } catch (_error) {
      return state;
    }
  }, [engine, state]);

  /**
   * Goes to the previous election phase.
   * No-op if already at the first phase.
   */
  const previous = useCallback(() => {
    try {
      const newState = engine.previousPhase();
      setState(newState);
      return newState;
    } catch (_error) {
      return state;
    }
  }, [engine, state]);

  /**
   * Jumps to a specific phase by ID.
   *
   * @param {string} phaseId - Phase identifier
   */
  const goTo = useCallback(
    (phaseId) => {
      try {
        const newState = engine.goToPhase(phaseId);
        setState(newState);
        return newState;
      } catch (_error) {
        return state;
      }
    },
    [engine, state]
  );

  /**
   * Refreshes the state from the engine.
   */
  const refresh = useCallback(() => {
    setState(engine.getState());
  }, [engine]);

  /** Whether the user can advance to the next phase */
  const canAdvance = useMemo(
    () => state.phaseIndex < state.totalPhases - 1,
    [state.phaseIndex, state.totalPhases]
  );

  /** Whether the user can go to the previous phase */
  const canGoBack = useMemo(
    () => state.phaseIndex > 0,
    [state.phaseIndex]
  );

  return {
    state,
    advance,
    previous,
    goTo,
    refresh,
    canAdvance,
    canGoBack,
  };
}

export default useElectionPhase;
