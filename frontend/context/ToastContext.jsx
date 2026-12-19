"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

const ToastContext = createContext(null);

const FADE_OUT_MS = 300;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());

  const dismiss = useCallback((id) => {
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }

    setToasts((list) =>
      list.map((t) => (t.id === id ? { ...t, leaving: true } : t))
    );

    const removeTimer = setTimeout(() => {
      setToasts((list) => list.filter((t) => t.id !== id));
      timers.current.delete(`remove-${id}`);
    }, FADE_OUT_MS);

    timers.current.set(`remove-${id}`, removeTimer);
  }, []);

  const toast = useCallback(
    (message, type = "info", duration = 3000) => {
      if (!message) return null;
      const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;

      setToasts((list) => [...list, { id, message: String(message), type, leaving: false }]);

      const timer = setTimeout(() => dismiss(id), duration);
      timers.current.set(id, timer);

      return id;
    },
    [dismiss]
  );

  useEffect(() => {
    const map = timers.current;
    return () => {
      map.forEach((timer) => clearTimeout(timer));
      map.clear();
    };
  }, []);

  const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-container" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            onClick={() => dismiss(t.id)}
            className={`toast-item toast-${t.type} ${
              t.leaving ? "toast-leaving" : "toast-entering"
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  return ctx || { toast: () => null, dismiss: () => {} };
}

export default ToastContext;
