/**
 * ErrorBoundary — React class component to catch runtime errors
 * Prevents a single component error from crashing the entire app.
 * Wrap around <Routes> in App.jsx.
 */

import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    // In production, send to an error tracking service (e.g. Sentry)
    console.error('[EcoTrack ErrorBoundary]', error, info.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary" role="alert" aria-live="assertive">
          <div className="error-boundary-inner">
            <span className="error-icon" aria-hidden="true">⚠️</span>
            <h2>Something went wrong</h2>
            <p>
              An unexpected error occurred. Your data is safe — it is stored locally in your browser.
            </p>
            {this.state.error && (
              <details className="error-details">
                <summary>Technical details</summary>
                <pre>{this.state.error.message}</pre>
              </details>
            )}
            <div className="error-actions">
              <button
                className="btn btn-primary"
                onClick={this.handleReset}
              >
                Try Again
              </button>
              <button
                className="btn btn-ghost"
                onClick={() => window.location.reload()}
              >
                Reload Page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
