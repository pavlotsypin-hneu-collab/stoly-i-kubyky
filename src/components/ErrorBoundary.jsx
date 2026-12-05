import { Component } from 'react';
import { resetDemoData } from '../data/storage.js';

/** Останній рубіж: якщо дані зламали рендер, показуємо зрозуміле повідомлення замість білого екрана. */
export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="flex min-h-screen items-center justify-center bg-page p-4">
        <div className="max-w-md rounded-card border border-line-disabled bg-surface p-6 text-center">
          <h1 className="text-h2 text-primary">Щось пішло не так</h1>
          <p className="mt-3 text-body text-secondary">Схоже, дані в браузері пошкоджено. Скиньте демо-дані, щоб продовжити.</p>
          <button
            type="button"
            className="mt-5 rounded-button bg-btn px-6 py-3 text-button text-onbutton hover:bg-btn-hover"
            onClick={() => { resetDemoData(); window.location.hash = '#/events'; this.setState({ error: null }); }}
          >
            Скинути демо-дані
          </button>
        </div>
      </div>
    );
  }
}
