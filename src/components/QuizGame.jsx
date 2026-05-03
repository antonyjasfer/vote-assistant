/**
 * @fileoverview QuizGame component — Election knowledge quiz with
 * timer, scoring, streak tracking, and difficulty levels.
 *
 * @module components/QuizGame
 */

import { useState, useCallback, useEffect, useRef, memo } from 'react';
import PropTypes from 'prop-types';
import { QUIZ_TIMER_SECONDS } from '../constants/index.js';

/**
 * Option letter labels for quiz answer display.
 * Defined outside component to avoid re-creation on each render.
 * @constant {string[]}
 */
const OPTION_LABELS = ['A', 'B', 'C', 'D'];

/**
 * Interactive election knowledge quiz with gamification.
 * Tests users on Indian election process with instant feedback.
 *
 * @param {Object} props
 * @param {Object} props.engine - ElectionEngine instance
 * @param {Function} [props.onAnswer] - Callback when an answer is submitted
 */
function QuizGame({ engine, onAnswer }) {
  const [question, setQuestion] = useState(null);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [result, setResult] = useState(null);
  const [quiz, setQuiz] = useState(() => engine.getQuizState());
  const [timer, setTimer] = useState(QUIZ_TIMER_SECONDS);
  const [isActive, setIsActive] = useState(false);
  const timerRef = useRef(null);

  /**
   * Loads the next quiz question.
   * Memoized to prevent unnecessary re-creation across renders.
   */
  const loadNextQuestion = useCallback(() => {
    const q = engine.getQuizQuestion();
    setQuestion(q);
    setSelectedAnswer(null);
    setResult(null);
    setTimer(QUIZ_TIMER_SECONDS);
    setIsActive(true);
  }, [engine]);

  /** Load first question */
  useEffect(() => {
    loadNextQuestion();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /** Timer countdown */
  useEffect(() => {
    if (isActive && timer > 0) {
      timerRef.current = setTimeout(() => {
        setTimer((t) => t - 1);
      }, 1000);
    } else if (timer === 0 && isActive) {
      setIsActive(false);
      if (question && selectedAnswer === null) {
        const res = engine.validateAnswer(question.id, -1);
        setResult({ ...res, isCorrect: false, timedOut: true });
        setQuiz(engine.getQuizState());
      }
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [timer, isActive, question, selectedAnswer, engine]);

  /**
   * Handles answer selection and validation.
   *
   * @param {number} answerIndex - Zero-based index of selected answer
   */
  const handleAnswer = useCallback(
    (answerIndex) => {
      if (result !== null || !question) return;

      setSelectedAnswer(answerIndex);
      setIsActive(false);

      const res = engine.validateAnswer(question.id, answerIndex);
      setResult(res);
      setQuiz(res.quiz);

      if (onAnswer) {
        onAnswer(question.id, res.isCorrect, question.difficulty);
      }
    },
    [engine, question, result, onAnswer]
  );



  return (
    <section className="glass-card" aria-labelledby="quiz-heading">
      <div className="glass-card__header">
        <span className="glass-card__icon" aria-hidden="true">🧠</span>
        <h2 className="glass-card__title" id="quiz-heading">Election Quiz</h2>
      </div>

      <div className="quiz" role="region" aria-label="Election knowledge quiz">
        {/* Score and Timer */}
        <div className="quiz__header">
          <div className="quiz__score">
            Score: <span className="quiz__score-value">{quiz.score}/{quiz.totalAnswered}</span>
            {quiz.streak > 1 && (
              <span className="quiz__streak" aria-live="polite">🔥 {quiz.streak} streak!</span>
            )}
          </div>
          <div className={`quiz__timer ${timer <= 5 ? 'quiz__timer--warning' : ''}`} aria-live="polite" aria-label={`${timer} seconds remaining`}>
            ⏱ {timer}s
          </div>
        </div>

        {question && (
          <>
            {/* Difficulty badge */}
            <span className={`quiz__difficulty quiz__difficulty--${question.difficulty}`}>
              {question.difficulty}
            </span>

            {/* Question */}
            <div className="quiz__question" role="heading" aria-level="3">
              {question.question}
            </div>

            {/* Options */}
            <div className="quiz__options" role="radiogroup" aria-label="Answer options">
              {question.options.map((option, index) => {
                let optClass = 'quiz__option';
                if (result !== null) {
                  if (index === question.correctAnswer) optClass += ' quiz__option--correct';
                  else if (index === selectedAnswer && !result.isCorrect) optClass += ' quiz__option--wrong';
                } else if (index === selectedAnswer) {
                  optClass += ' quiz__option--selected';
                }

                return (
                  <button
                    key={index}
                    className={optClass}
                    onClick={() => handleAnswer(index)}
                    disabled={result !== null}
                    role="radio"
                    aria-checked={selectedAnswer === index}
                    aria-label={`Option ${OPTION_LABELS[index]}: ${option}`}
                    id={`quiz-option-${index}`}
                  >
                    <span className="quiz__option-letter">{OPTION_LABELS[index]}</span>
                    {option}
                  </button>
                );
              })}
            </div>

            {/* Explanation */}
            {result && (
              <div className="quiz__explanation" role="alert" aria-live="polite">
                <strong>{result.isCorrect ? '✅ Correct!' : result.timedOut ? '⏰ Time\'s up!' : '❌ Incorrect.'}</strong>
                {' '}{result.explanation}
              </div>
            )}

            {/* Next button */}
            {result && (
              <button
                className="btn btn--primary"
                onClick={loadNextQuestion}
                aria-label="Next question"
                id="quiz-next"
              >
                Next Question →
              </button>
            )}
          </>
        )}
      </div>
    </section>
  );
}

QuizGame.propTypes = {
  /** ElectionEngine instance for quiz logic */
  engine: PropTypes.shape({
    getQuizQuestion: PropTypes.func.isRequired,
    validateAnswer: PropTypes.func.isRequired,
    getQuizState: PropTypes.func.isRequired,
  }).isRequired,
  /** Callback fired when an answer is submitted */
  onAnswer: PropTypes.func,
};

const MemoizedQuizGame = memo(QuizGame);
MemoizedQuizGame.displayName = 'QuizGame';
export default MemoizedQuizGame;
