/**
 * @fileoverview ErrorBoundary component for graceful crash recovery.
 * Catches runtime errors in child components and displays a fallback UI.
 * Stack traces are never exposed to end users.
 *
 * @module components/ErrorBoundary
 */

import { Component } from 'react';
import PropTypes from 'prop-types';
import Logger from '../utils/logger.js';

/**
 * React Error Boundary component.
 * Wraps the entire application to prevent white-screen crashes.
 *
 * @class
 * @extends Component
 */
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  /**
   * Derives error state from caught error.
   *
   * @param {Error} error - The caught error
   * @returns {Object} Updated state
   */
  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected error occurred.',
    };
  }

  /**
   * Logs error details to console (development only).
   *
   * @param {Error} error - The caught error
   * @param {Object} errorInfo - React error info with componentStack
   */
  componentDidCatch(error, errorInfo) {
    // Logger gates output to development mode only
    Logger.error('[ErrorBoundary] Caught error:', error);
    Logger.error('[ErrorBoundary] Component stack:', errorInfo?.componentStack);
  }

  /**
   * Resets error state to allow retry.
   */
  handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary" role="alert" aria-live="assertive">
          <div className="error-boundary__icon" aria-hidden="true">⚠️</div>
          <h2 className="error-boundary__title">Something went wrong</h2>
          <p className="error-boundary__message">
            The application encountered an unexpected error. Please try refreshing the page.
          </p>
          <button
            className="btn btn--primary"
            onClick={this.handleReset}
            aria-label="Try again — reset the application"
          >
            🔄 Try Again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

ErrorBoundary.propTypes = {
  /** Child components to wrap with error protection */
  children: PropTypes.node.isRequired,
};

export default ErrorBoundary;
