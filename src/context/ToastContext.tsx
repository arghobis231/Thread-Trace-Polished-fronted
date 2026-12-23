import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

type ToastKind = 'success' | 'error' | 'info';

interface ToastItem {
  id: string;
  kind: ToastKind;
  title: string;
  description?: string;
}

interface ToastContextValue {
  notify: (toast: Omit<ToastItem, 'id'>) => void;
  success: (title: string, description?: string) => void;
  error: (title: string, description?: string) => void;
  info: (title: string, description?: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (toast: Omit<ToastItem, 'id'>) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      window.setTimeout(() => {
        dismiss(id);
      }, 5000);
    },
    [dismiss]
  );

  const value = useMemo<ToastContextValue>(
    () => ({
      notify,
      success: (title, description) => notify({ kind: 'success', title, description }),
      error: (title, description) => notify({ kind: 'error', title, description }),
      info: (title, description) => notify({ kind: 'info', title, description }),
    }),
    [notify]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
      >
        {toasts.map((toast) => {
          const Icon =
            toast.kind === 'success'
              ? CheckCircle2
              : toast.kind === 'error'
                ? AlertCircle
                : Info;
          const borderClass =
            toast.kind === 'success'
              ? 'border-[#C4D6C8] dark:border-[#3D5D4C]'
              : toast.kind === 'error'
                ? 'border-[#E6C2C0] dark:border-[#623C3B]'
                : 'border-[var(--tt-border)]';
          const iconBgClass =
            toast.kind === 'success'
              ? 'bg-[#EAF2EC] text-[#183F35] dark:bg-[#1F382C] dark:text-[#BDD4C2]'
              : toast.kind === 'error'
                ? 'bg-[#FBECEB] text-[#8B2D29] dark:bg-[#3C2323] dark:text-[#EEA8A4]'
                : 'bg-[var(--tt-accent-soft)] text-[var(--tt-accent)]';

          return (
            <div
              key={toast.id}
              role="status"
              className={`tt-animate-toast pointer-events-auto flex items-start gap-3 rounded-xl border bg-[var(--tt-surface)] p-3.5 text-[var(--tt-text)] shadow-lg ${borderClass}`}
            >
              <div
                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${iconBgClass}`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[var(--tt-text)]">{toast.title}</p>
                {toast.description && (
                  <p className="mt-0.5 text-xs leading-relaxed text-[var(--tt-text-secondary)]">
                    {toast.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                className="rounded-lg p-1 text-[var(--tt-text-muted)] transition-colors hover:bg-[var(--tt-surface-elevated)] hover:text-[var(--tt-text)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used inside ToastProvider');
  }
  return ctx;
}
