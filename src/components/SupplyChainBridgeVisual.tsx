import { Boxes, Building2, Factory, GitBranch, QrCode } from 'lucide-react';

interface SupplyChainBridgeVisualProps {
  variant?: 'overview' | 'passport';
}

const STAGES = [
  {
    step: '01',
    label: 'Origin & Parties',
    detail: 'Brands, mills, tier links',
    icon: Building2,
    active: true,
  },
  {
    step: '02',
    label: 'Manufacturing',
    detail: 'Facilities & process lines',
    icon: Factory,
    active: true,
  },
  {
    step: '03',
    label: 'Lot Accounting',
    detail: 'Material & garment balances',
    icon: Boxes,
    active: true,
  },
  {
    step: '04',
    label: 'Traceability Chain',
    detail: 'SHA-256 process events',
    icon: GitBranch,
    active: true,
  },
  {
    step: '05',
    label: 'Digital Passport',
    detail: 'Planned public disclosure',
    icon: QrCode,
    active: false,
  },
] as const;

export function SupplyChainBridgeVisual({ variant = 'overview' }: SupplyChainBridgeVisualProps) {
  return (
    <div className="rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] p-5 shadow-[var(--tt-shadow-card)] sm:p-6">
      <div className="flex flex-col justify-between gap-2 border-b border-[var(--tt-border)] pb-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-[var(--tt-copper-text)]">
            {variant === 'passport'
              ? 'Digital Product Passports in the Supply Chain'
              : 'From Physical Garment to Verified Provenance'}
          </p>
          <h2 className="mt-1 font-display text-base font-semibold text-[var(--tt-text)] sm:text-lg">
            {variant === 'passport'
              ? 'How active supply-chain records support future Digital Product Passports'
              : 'Physical textile flow paired with structured digital records'}
          </h2>
        </div>
        <p className="text-xs text-[var(--tt-text-muted)]">
          Stages 01–04 active · Stage 05 planned
        </p>
      </div>

      {/* Horizontal connected journey */}
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {STAGES.map((stage, index) => {
          const Icon = stage.icon;
          return (
            <div
              key={stage.step}
              className={`relative flex flex-col justify-between rounded-lg border p-3.5 transition-colors ${
                stage.active
                  ? 'border-[var(--tt-border)] bg-[var(--tt-surface-warm)]'
                  : 'border-dashed border-[var(--tt-border-strong)] bg-[var(--tt-bg-subtle)]/55'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`font-mono text-xs font-semibold tabular-nums ${
                    stage.active ? 'text-[var(--tt-sage-text)]' : 'text-[var(--tt-copper-text)]'
                  }`}
                >
                  {stage.step}
                </span>
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-md border ${
                    stage.active
                      ? 'border-[var(--tt-border)] bg-[var(--tt-surface)] text-[var(--tt-accent)]'
                      : 'border-[var(--tt-border)] bg-[var(--tt-surface)] text-[var(--tt-copper-text)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                </div>
              </div>

              <div className="mt-3">
                <p className="text-sm font-semibold text-[var(--tt-text)]">{stage.label}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--tt-text-muted)]">
                  {stage.detail}
                </p>
              </div>

              <div className="mt-3 border-t border-[var(--tt-border)] pt-2 text-[11px] font-medium">
                {stage.active ? (
                  <span className="text-[var(--tt-sage-text)]">Active Registry Stage</span>
                ) : (
                  <span className="text-[var(--tt-copper-text)]">Planned</span>
                )}
              </div>

              {index < STAGES.length - 1 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-2.5 top-1/2 hidden h-px w-4 bg-[var(--tt-border-strong)] lg:block"
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
