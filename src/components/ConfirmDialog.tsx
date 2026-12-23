import { AlertTriangle } from 'lucide-react';
import { Modal } from './Modal';

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  tone?: 'primary' | 'danger';
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  loading = false,
  tone = 'primary',
}: ConfirmDialogProps) {
  return (
    <Modal
      open={open}
      onClose={loading ? () => undefined : onClose}
      title={title}
      size="md"
      footer={
        <>
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="whitespace-nowrap rounded-lg border border-[var(--tt-border-strong)] bg-[var(--tt-surface)] px-4 py-2 text-sm font-medium text-[var(--tt-text-secondary)] transition-colors hover:bg-[var(--tt-surface-elevated)] hover:text-[var(--tt-text)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)] disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50 ${
              tone === 'danger'
                ? 'bg-[#A13631] text-white hover:bg-[#8B2D29] focus-visible:outline-[#A13631]'
                : 'bg-[var(--tt-accent)] text-[var(--tt-accent-fg)] hover:bg-[var(--tt-accent-hover)] focus-visible:outline-[var(--tt-ring)]'
            }`}
          >
            {loading ? 'Processing…' : confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex items-start gap-3.5">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
            tone === 'danger'
              ? 'border-[#E6C2C0] bg-[#FBECEB] text-[#8B2D29] dark:border-[#623C3B] dark:bg-[#3C2323] dark:text-[#EEA8A4]'
              : 'border-[#E5C8B5] bg-[#FAF0E8] text-[#B87550] dark:border-[#5D4334] dark:bg-[#382921] dark:text-[#C68C68]'
          }`}
        >
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </div>
        <p className="pt-0.5 text-sm leading-relaxed text-[var(--tt-text-secondary)]">
          {message}
        </p>
      </div>
    </Modal>
  );
}
