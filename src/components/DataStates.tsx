import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

export function LoadingTableSkeleton({
  rows = 5,
  columns = 5,
}: {
  rows?: number;
  columns?: number;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] shadow-[var(--tt-shadow-card)]">
      <div className="overflow-x-auto">
        <div className="min-w-[640px] divide-y divide-[var(--tt-border)]">
          <div
            className="grid gap-4 bg-[var(--tt-surface-warm)] px-4 py-3.5"
            style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: columns }).map((_, idx) => (
              <div
                key={idx}
                className="h-3.5 w-20 animate-pulse rounded bg-[var(--tt-border)]"
              />
            ))}
          </div>
          {Array.from({ length: rows }).map((_, rowIdx) => (
            <div
              key={rowIdx}
              className="grid items-center gap-4 px-4 py-3.5"
              style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
            >
              {Array.from({ length: columns }).map((__, colIdx) => (
                <div
                  key={colIdx}
                  className="h-4 animate-pulse rounded bg-[var(--tt-surface-elevated)]"
                  style={{ width: colIdx === 0 ? '82%' : colIdx === columns - 1 ? '55%' : '68%' }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] px-6 py-14 text-center shadow-[var(--tt-shadow-card)]">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface-warm)] text-[var(--tt-accent)]">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-[var(--tt-text)]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[var(--tt-text-secondary)]">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorBanner({
  title = 'Unable to load data',
  message,
  endpoint,
  onRetry,
}: {
  title?: string;
  message: string;
  endpoint?: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col justify-between gap-4 rounded-xl border border-[#E6C2C0] bg-[#FBECEB] p-4 sm:flex-row sm:items-center dark:border-[#623C3B] dark:bg-[#3A2222]"
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F5D8D6] text-[#8B2D29] dark:bg-[#4F2D2D] dark:text-[#EEA8A4]">
          <AlertCircle className="h-4 w-4" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#6F201D] dark:text-[#F7CECB]">{title}</p>
          <p className="mt-0.5 text-sm leading-relaxed text-[#7F2925] dark:text-[#EBB9B5]">
            {message}
          </p>
          {endpoint && (
            <p className="mt-1.5 break-all font-mono text-xs text-[#8B2D29] dark:text-[#DDA19D]">
              Endpoint: {endpoint}
            </p>
          )}
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E0B1AE] bg-white px-3.5 py-2 text-xs font-medium text-[#7F2925] transition-colors hover:bg-[#FDF6F6] focus-visible:outline-2 focus-visible:outline-[#8B2D29] dark:border-[#6E4443] dark:bg-[#2E1B1B] dark:text-[#F5C6C3] dark:hover:bg-[#3F2525]"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Retry
        </button>
      )}
    </div>
  );
}
