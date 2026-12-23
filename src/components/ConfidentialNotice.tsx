import { Lock } from 'lucide-react';

export function ConfidentialNotice({ fields }: { fields: string[] }) {
  return (
    <div className="flex items-start gap-2.5 rounded-lg border border-[var(--tt-border)] bg-[var(--tt-surface-warm)] px-3.5 py-2.5 text-xs text-[var(--tt-text-secondary)]">
      <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-[var(--tt-border)] bg-[var(--tt-surface)] text-[var(--tt-copper)]">
        <Lock className="h-3 w-3" aria-hidden="true" />
      </div>
      <p className="leading-relaxed">
        Confidential fields (
        <span className="font-mono text-[11px] text-[var(--tt-text)]">{fields.join(', ')}</span>)
        are intentionally excluded from standard forms and displays in accordance with ThreadTrace
        privacy controls.
      </p>
    </div>
  );
}
