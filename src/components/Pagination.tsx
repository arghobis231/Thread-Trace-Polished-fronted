import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

export function Pagination({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalItems <= pageSize) return null;

  const start = (currentPage - 1) * pageSize + 1;
  const end = Math.min(totalItems, currentPage * pageSize);

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-[var(--tt-border)] bg-[var(--tt-surface-warm)] px-4 py-3 sm:flex-row">
      <p className="text-xs text-[var(--tt-text-secondary)] tabular-nums">
        Showing <span className="font-semibold text-[var(--tt-text)]">{start}</span>–
        <span className="font-semibold text-[var(--tt-text)]">{end}</span> of{' '}
        <span className="font-semibold text-[var(--tt-text)]">{totalItems}</span> records
      </p>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-[var(--tt-border)] bg-[var(--tt-surface)] px-3 py-1.5 text-xs font-medium text-[var(--tt-text-secondary)] transition-colors hover:bg-[var(--tt-surface-elevated)] hover:text-[var(--tt-text)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Previous
        </button>
        <span className="px-2.5 text-xs font-medium text-[var(--tt-text-secondary)] tabular-nums">
          Page {currentPage} of {totalPages}
        </span>
        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-[var(--tt-border)] bg-[var(--tt-surface)] px-3 py-1.5 text-xs font-medium text-[var(--tt-text-secondary)] transition-colors hover:bg-[var(--tt-surface-elevated)] hover:text-[var(--tt-text)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)] disabled:cursor-not-allowed disabled:opacity-45"
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
