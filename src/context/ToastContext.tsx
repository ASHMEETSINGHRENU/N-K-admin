import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import { CheckCircle2, Sparkles, AlertCircle, Info, X } from 'lucide-react';

export type ToastVariant = 'luxury' | 'success' | 'info' | 'error';

export interface ToastInput {
  title: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number;
}

interface ToastItem extends ToastInput {
  id: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  showToast: (toast: ToastInput) => string;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export const AdminToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Map<string, number>>(new Map());

  const dismissToast = useCallback((id: string) => {
    const existing = timersRef.current.get(id);
    if (existing !== undefined) {
      window.clearTimeout(existing);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    ({ title, description, variant = 'luxury', duration = 3800 }: ToastInput) => {
      const id = `atoast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);
      const timer = window.setTimeout(() => dismissToast(id), duration);
      timersRef.current.set(id, timer);
      return id;
    },
    [dismissToast]
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const t of timers.values()) window.clearTimeout(t);
      timers.clear();
    };
  }, []);

  const getIcon = (variant: ToastVariant) => {
    switch (variant) {
      case 'success':
        return <CheckCircle2 className="w-4 h-4 text-[#7EA488] shrink-0" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />;
      case 'info':
        return <Info className="w-4 h-4 text-[#D8C3A5] shrink-0" />;
      default:
        return <Sparkles className="w-4 h-4 text-[#B08D57] shrink-0" />;
    }
  };

  const getAccent = (variant: ToastVariant) => {
    switch (variant) {
      case 'success':
        return 'border-l-2 border-l-[#5D7A65]';
      case 'error':
        return 'border-l-2 border-l-rose-400';
      default:
        return 'border-l-2 border-l-[#B08D57]';
    }
  };

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-[120] flex flex-col gap-2.5 w-[calc(100vw-2.5rem)] sm:w-[360px] pointer-events-none font-ui"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={`pointer-events-auto relative bg-[#0B2135] text-[#F7F3EA] border border-[#D8C3A5]/25 shadow-[0_20px_40px_-15px_rgba(11,33,53,0.45)] p-3.5 pr-9 flex items-start gap-2.5 ${getAccent(
              t.variant
            )}`}
          >
            <div className="mt-0.5">{getIcon(t.variant)}</div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-[#F7F3EA] leading-snug">{t.title}</p>
              {t.description && (
                <p className="text-[11px] text-[#E9E1D4]/75 font-light mt-0.5 leading-relaxed">
                  {t.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss notification"
              className="absolute top-3 right-3 text-[#E9E1D4]/60 hover:text-[#F7F3EA]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useAdminToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useAdminToast must be used within AdminToastProvider');
  return ctx;
};
