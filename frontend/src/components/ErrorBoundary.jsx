import { Component } from 'react';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected UI error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="ff-container" style={{ padding: '4rem 1.5rem' }}>
          <div className="ff-alert ff-alert-error">
            <div>
              <strong>Something went wrong in the FleetFlow interface.</strong>
              <p style={{ margin: '0.4rem 0 0.9rem' }}>{this.state.errorMessage}</p>
              <button
                type="button"
                className="ff-btn ff-btn-outline"
                onClick={() => window.location.reload()}
              >
                Reload Application
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
