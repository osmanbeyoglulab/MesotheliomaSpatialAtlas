import { Component } from 'react';

// Catches render errors and failed lazy-chunk loads (e.g. a tab left open across a redeploy)
// so the page never goes blank. A chunk failure triggers one automatic reload.
export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error) {
    const chunk = /dynamically imported module|Importing a module script failed|ChunkLoadError/i.test(String(error?.message));
    const last = Number(sessionStorage.getItem('chunk-reload') || 0);
    if (chunk && Date.now() - last > 30000) {
      sessionStorage.setItem('chunk-reload', String(Date.now()));
      window.location.reload();
    }
  }

  componentDidUpdate(prev) {
    if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null });
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="container section">
        <div className="card notice" role="alert">
          <span>Something went wrong while loading this page.</span>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => window.location.reload()}>
            Reload
          </button>
        </div>
      </div>
    );
  }
}
