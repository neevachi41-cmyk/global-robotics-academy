import React from 'react';
import { errorsAPI } from '../services/api';

let globalListenersAttached = false;

export function attachGlobalErrorTracking() {
  if (globalListenersAttached || typeof window === 'undefined') return;
  globalListenersAttached = true;

  window.addEventListener('error', (event) => {
    const msg = event?.message || event?.error?.message;
    if (!msg) return;
    errorsAPI
      .report({
        message: msg,
        stack: event?.error?.stack || `${event.filename || ''}:${event.lineno || ''}`,
        url: window.location.href,
        severity: 'error',
      })
      .catch(() => {});
  });

  window.addEventListener('unhandledrejection', (event) => {
    const reason = event?.reason;
    const msg =
      (typeof reason === 'string' && reason) ||
      reason?.message ||
      'Unhandled Promise Rejection';
    errorsAPI
      .report({
        message: msg,
        stack: reason?.stack || '',
        url: window.location.href,
        severity: 'error',
      })
      .catch(() => {});
  });
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Something went wrong.' };
  }

  componentDidCatch(error, info) {
    errorsAPI
      .report({
        message: error?.message || 'React Render Crash',
        stack: `${error?.stack || ''}\n${info?.componentStack || ''}`.trim(),
        url: typeof window !== 'undefined' ? window.location.href : '',
        severity: 'fatal',
      })
      .catch(() => {});
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '70vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '32px',
            textAlign: 'center',
            background: '#eff7ff',
          }}
        >
          <h2 style={{ color: '#091322', marginBottom: '12px' }}>Something went wrong</h2>
          <p style={{ color: '#475569', maxWidth: '460px', marginBottom: '22px' }}>
            Our team has been notified automatically. Please reload the page or return to the Home page.
          </p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                padding: '11px 22px',
                borderRadius: '999px',
                border: 'none',
                background: '#0096B9',
                color: '#ffffff',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Reload Page
            </button>
            <a
              href="/"
              style={{
                padding: '11px 22px',
                borderRadius: '999px',
                border: '1.5px solid #0096B9',
                color: '#0096B9',
                fontWeight: 700,
                textDecoration: 'none',
              }}
            >
              Back to Home
            </a>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
