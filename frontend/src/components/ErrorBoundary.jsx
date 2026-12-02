import { Component } from 'react';
import Brand from './Brand';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('Unhandled UI error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fatal-screen">
          <Brand />
          <h1>Something went wrong</h1>
          <p>The console hit an unexpected error. Reloading usually fixes it.</p>
          <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
            Reload console
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
