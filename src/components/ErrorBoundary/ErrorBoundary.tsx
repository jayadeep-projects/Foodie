import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

/**
 * Top-level error boundary to catch unexpected rendering errors and present
 * a friendly recovery screen.
 */
export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  public state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(_error: Error, _errorInfo: ErrorInfo): void {
    // Hook into a logging/monitoring service (e.g., Sentry) in production.
  }

  private handleReload = (): void => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.href = '/';
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <main className="stage-placeholder">
          <div className="stage-placeholder__card">
            <span className="stage-placeholder__badge">
              <AlertTriangle size={14} /> Something went wrong
            </span>
            <h1 className="stage-placeholder__title">Oops, we hit a snag</h1>
            <p className="stage-placeholder__desc">
              {this.state.errorMessage ||
                'Please reload the page to continue ordering with Foodie.'}
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={this.handleReload}
            >
              <RotateCcw size={16} /> Return to Foodie Home
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
