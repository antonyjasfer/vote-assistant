/**
 * @fileoverview AiGuide component — Conversational chatbot interface
 * powered by Google Gemini AI for election education Q&A.
 *
 * @module components/AiGuide
 */

import { useState, useRef, useCallback, useEffect, memo } from 'react';
import PropTypes from 'prop-types';

/**
 * Formats message text with basic markdown-style rendering.
 * Defined outside the component to avoid re-creation on each render.
 *
 * @param {string} text - Raw message text
 * @returns {string} HTML-formatted text
 */
function formatMessage(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br />');
}

/**
 * AI-powered election education chatbot interface.
 * Sends user questions to GeminiService and displays responses.
 *
 * @param {Object} props
 * @param {Object} props.geminiService - GeminiService instance
 * @param {Object} props.engineState - Current ElectionEngine state
 * @param {Function} [props.onMessageSent] - Callback when a message is sent
 */
function AiGuide({ geminiService, engineState, onMessageSent }) {
  const [messages, setMessages] = useState(() => [
    {
      id: 'welcome',
      role: 'ai',
      text: '🗳️ **Welcome to VOTE AI Guide!**\n\nI can help you with:\n- 📝 How to register as a voter\n- 📄 What documents you need\n- 🗳️ How voting works on polling day\n- 🔢 How votes are counted\n- ⚖️ Your rights as a voter\n\n*Ask me any question about the Indian election process!*\n\n💡 *Tip: Navigate the timeline above to explore each phase step by step.*',
      timestamp: Date.now(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  /** Auto-scroll to bottom when new messages arrive */
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  /**
   * Sends a message to the AI and displays the response.
   */
  const handleSend = useCallback(async () => {
    const trimmed = input.trim();
    if (!trimmed || isTyping) return;

    // Add user message
    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await geminiService.ask(trimmed, engineState);

      const aiMsg = {
        id: `ai-${Date.now()}`,
        role: 'ai',
        text: response,
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, aiMsg]);

      if (onMessageSent) {
        onMessageSent(trimmed, geminiService.isMockMode());
      }
    } catch (_error) {
      const errorMsg = {
        id: `error-${Date.now()}`,
        role: 'ai',
        text: '❌ Sorry, I encountered an error. Please try again.',
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
      inputRef.current?.focus();
    }
  }, [input, isTyping, geminiService, engineState, onMessageSent]);

  /**
   * Handles Enter key press to send message.
   *
   * @param {KeyboardEvent} e - Keyboard event
   */
  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend]
  );



  return (
    <div className="glass-card glass-card--elevated ai-guide-container">
      <div className="glass-card__header">
        <span className="glass-card__icon" aria-hidden="true">💬</span>
        <h2 className="glass-card__title">AI Election Guide</h2>
        {geminiService?.isMockMode() && (
          <span className="mock-badge" aria-label="Running in demo mode">
            Demo Mode
          </span>
        )}
      </div>

      <div className="ai-guide" role="complementary" aria-label="AI Election Guide chat">
        {/* Messages */}
        <div
          className="ai-guide__messages"
          role="log"
          aria-live="polite"
          aria-label="Chat messages"
        >
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`ai-guide__message ai-guide__message--${msg.role}`}
              aria-label={msg.role === 'user' ? 'Your message' : 'AI Guide response'}
            >
              <div dangerouslySetInnerHTML={{ __html: formatMessage(msg.text) }} />
            </div>
          ))}

          {/* Typing indicator */}
          {isTyping && (
            <div className="ai-guide__typing" aria-label="AI Guide is typing" role="status">
              <span className="ai-guide__typing-dot" aria-hidden="true"></span>
              <span className="ai-guide__typing-dot" aria-hidden="true"></span>
              <span className="ai-guide__typing-dot" aria-hidden="true"></span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input area */}
        <div className="ai-guide__input-area">
          <input
            ref={inputRef}
            type="text"
            className="ai-guide__input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about elections, registration, voting..."
            aria-label="Type your question about the election process"
            maxLength={500}
            disabled={isTyping}
            autoComplete="off"
            id="ai-guide-input"
          />
          <button
            className="ai-guide__send-btn"
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            aria-label="Send message"
            id="ai-guide-send"
          >
            ➤
          </button>
        </div>
      </div>
    </div>
  );
}

AiGuide.propTypes = {
  /** GeminiService instance for AI interaction */
  geminiService: PropTypes.shape({
    ask: PropTypes.func.isRequired,
    isMockMode: PropTypes.func.isRequired,
  }).isRequired,
  /** Current ElectionEngine state for context-aware responses */
  engineState: PropTypes.object,
  /** Callback fired when a message is sent */
  onMessageSent: PropTypes.func,
};

const MemoizedAiGuide = memo(AiGuide);
MemoizedAiGuide.displayName = 'AiGuide';
export default MemoizedAiGuide;
