import { createContext, useState, useCallback, useMemo } from 'react';
import { generateId } from '../../utils/validation';

export const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, type = 'info', duration = 3500) => {
    const id = generateId('toast');
    setToasts((prev) => [...prev, { id, message, type }]);
    if (duration > 0) {
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    }
    return id;
  }, []);

  const value = useMemo(
    () => ({
      toasts,
      dismiss,
      showToast,
      success: (msg, duration) => showToast(msg, 'success', duration),
      error: (msg, duration) => showToast(msg, 'error', duration ?? 4500),
      info: (msg, duration) => showToast(msg, 'info', duration),
    }),
    [toasts, dismiss, showToast]
  );

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}
