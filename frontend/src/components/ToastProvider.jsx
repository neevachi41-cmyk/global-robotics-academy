import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import './ToastProvider.css';

const ToastContext = createContext(null);

const ICONS = {
  success: 'fa-solid fa-circle-check',
  error: 'fa-solid fa-circle-exclamation',
  warning: 'fa-solid fa-triangle-exclamation',
  info: 'fa-solid fa-circle-info',
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const idCounter = useRef(0);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const show = useCallback(
    (message, type = 'info', duration = 4500) => {
      if (!message) return null;
      const id = ++idCounter.current;
      setToasts((prev) => [...prev.slice(-4), { id, message: String(message), type, duration }]);
      if (duration > 0) {
        window.setTimeout(() => {
          setToasts((prev) => prev.filter((t) => t.id !== id));
        }, duration);
      }
      return id;
    },
    []
  );

  const api = useMemo(
    () => ({
      show,
      dismiss,
      success: (msg, duration) => show(msg, 'success', duration),
      error: (msg, duration) => show(msg, 'error', duration ?? 6000),
      warning: (msg, duration) => show(msg, 'warning', duration ?? 5000),
      info: (msg, duration) => show(msg, 'info', duration),
    }),
    [show, dismiss]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="gra-toast-stack" aria-live="polite" aria-atomic="true">
        {toasts.map((t) => (
          <div key={t.id} className={`gra-toast is-${t.type}`} role="status">
            <i className={`${ICONS[t.type] || ICONS.info} gra-toast-icon`} aria-hidden="true"></i>
            <span className="gra-toast-msg">{t.message}</span>
            <button
              type="button"
              className="gra-toast-close"
              onClick={() => dismiss(t.id)}
              aria-label="Dismiss notification"
            >
              &times;
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      show: () => {},
      dismiss: () => {},
      success: () => {},
      error: () => {},
      warning: () => {},
      info: () => {},
    };
  }
  return ctx;
};

export default ToastProvider;
