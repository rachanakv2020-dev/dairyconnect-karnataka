import React, { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertTriangle, Info, X, XCircle } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const styles = {
    success: 'border-[#68A832]/50 bg-white text-[#155B35]',
    error: 'border-rose-300 bg-rose-50 text-rose-800',
    warning: 'border-[#F2C45B] bg-[#FFF8E8] text-[#6d4f08]',
    info: 'border-sky-200 bg-sky-50 text-sky-900',
  };

  const icons = {
    success: <CheckCircle2 className="h-4 w-4 shrink-0 text-[#68A832]" />,
    error: <XCircle className="h-4 w-4 shrink-0 text-rose-600" />,
    warning: <AlertTriangle className="h-4 w-4 shrink-0 text-[#b88616]" />,
    info: <Info className="h-4 w-4 shrink-0 text-sky-600" />,
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[60] flex max-w-sm flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-semibold shadow-lg ${styles[t.type] || styles.info}`}
          >
            {icons[t.type] || icons.info}
            <span className="flex-1">{t.message}</span>
            <button onClick={() => dismiss(t.id)} className="opacity-60 hover:opacity-100" aria-label="Close notification">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}
