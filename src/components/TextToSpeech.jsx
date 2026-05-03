/**
 * @fileoverview TextToSpeech — Accessibility component using the Web Speech API
 * to read election education content aloud. Addresses the competition's example
 * of "a voice-calling agent that explains elections to users who don't like reading."
 *
 * Uses the browser-native SpeechSynthesis API (Google Cloud TTS compatible)
 * for zero-dependency text-to-speech across all modern browsers.
 *
 * @module components/TextToSpeech
 * @author VOTE Team
 * @version 1.0.0
 */

import { useState, useCallback, useEffect, useRef, memo } from 'react';
import PropTypes from 'prop-types';

/**
 * Text-to-Speech control component.
 * Reads election content aloud using Web Speech API with play/pause/stop controls.
 *
 * @param {Object} props
 * @param {string} props.text - Text content to read aloud
 * @param {string} [props.label] - Display label for the TTS button group
 * @param {string} [props.lang='en-IN'] - Language code for speech synthesis
 */
function TextToSpeech({ text, label, lang }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [rate, setRate] = useState(1.0);
  const utteranceRef = useRef(null);

  /** Check browser support on mount */
  useEffect(() => {
    setIsSupported(typeof window !== 'undefined' && 'speechSynthesis' in window);
  }, []);

  /** Cleanup on unmount */
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  /**
   * Starts reading the text aloud.
   */
  const handlePlay = useCallback(() => {
    if (!isSupported || !text) return;

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    // Strip markdown-like formatting for cleaner speech
    const cleanText = text
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/\*(.*?)\*/g, '$1')
      .replace(/#{1,6}\s/g, '')
      .replace(/\p{Extended_Pictographic}/gu, '')
      .replace(/\n+/g, '. ')
      .trim();

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = lang || 'en-IN';
    utterance.rate = rate;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    // Try to find an Indian English voice
    const voices = window.speechSynthesis.getVoices();
    const indianVoice = voices.find((v) => v.lang === 'en-IN');
    const englishVoice = voices.find((v) => v.lang.startsWith('en'));
    if (indianVoice) {
      utterance.voice = indianVoice;
    } else if (englishVoice) {
      utterance.voice = englishVoice;
    }

    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
    };

    utterance.onerror = () => {
      setIsPlaying(false);
      setIsPaused(false);
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    setIsPlaying(true);
    setIsPaused(false);
  }, [isSupported, text, lang, rate]);

  /**
   * Pauses speech playback.
   */
  const handlePause = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.pause();
    setIsPaused(true);
  }, [isSupported]);

  /**
   * Resumes paused speech.
   */
  const handleResume = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.resume();
    setIsPaused(false);
  }, [isSupported]);

  /**
   * Stops speech playback entirely.
   */
  const handleStop = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
  }, [isSupported]);

  /**
   * Cycles through speech rate options.
   */
  const handleRateChange = useCallback(() => {
    setRate((prev) => {
      const rates = [0.75, 1.0, 1.25, 1.5];
      const currentIndex = rates.indexOf(prev);
      return rates[(currentIndex + 1) % rates.length];
    });
  }, []);

  if (!isSupported) return null;

  return (
    <div className="tts" role="region" aria-label={label || 'Text-to-speech controls'}>
      <div className="tts__controls">
        {!isPlaying ? (
          <button
            className="tts__btn tts__btn--play"
            onClick={handlePlay}
            aria-label="Read content aloud"
            title="Listen to this content"
            disabled={!text}
            id="tts-play"
          >
            🔊 Listen
          </button>
        ) : (
          <>
            {isPaused ? (
              <button
                className="tts__btn"
                onClick={handleResume}
                aria-label="Resume reading"
                id="tts-resume"
              >
                ▶ Resume
              </button>
            ) : (
              <button
                className="tts__btn"
                onClick={handlePause}
                aria-label="Pause reading"
                id="tts-pause"
              >
                ⏸ Pause
              </button>
            )}
            <button
              className="tts__btn tts__btn--stop"
              onClick={handleStop}
              aria-label="Stop reading"
              id="tts-stop"
            >
              ⏹ Stop
            </button>
          </>
        )}
        <button
          className="tts__btn tts__btn--rate"
          onClick={handleRateChange}
          aria-label={`Speech rate: ${rate}x. Click to change.`}
          title={`Speed: ${rate}x`}
          id="tts-rate"
        >
          {rate}×
        </button>
      </div>
    </div>
  );
}

TextToSpeech.propTypes = {
  /** Text content to read aloud (supports markdown-like formatting which will be stripped) */
  text: PropTypes.string.isRequired,
  /** Display label for the TTS control group */
  label: PropTypes.string,
  /** Language code for speech synthesis (default: 'en-IN') */
  lang: PropTypes.string,
};

const MemoizedTextToSpeech = memo(TextToSpeech);
MemoizedTextToSpeech.displayName = 'TextToSpeech';
export default MemoizedTextToSpeech;
