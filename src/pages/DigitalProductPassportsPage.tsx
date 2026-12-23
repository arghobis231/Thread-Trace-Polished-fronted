import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Boxes,
  Building2,
  Clock,
  Factory,
  GitBranch,
  Leaf,
  Lock,
  QrCode,
  Sprout,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { SupplyChainBridgeVisual } from '../components/SupplyChainBridgeVisual';
import garmentPassportImg from '../assets/images/garment_passport_editorial_1797319901321.jpg';

const PASSPORT_LAYERS = [
  {
    index: '01',
    title: 'Raw Material Origin',
    source: 'Active Lot Material Type',
    status: 'Active Foundation',
    active: true,
    icon: Sprout,
  },
  {
    index: '02',
    title: 'Supplier & Organization Information',
    source: 'Organizations & Tier Links',
    status: 'Active Foundation',
    active: true,
    icon: Building2,
  },
  {
    index: '03',
    title: 'Manufacturing Facilities',
    source: 'Facilities & Production Lines',
    status: 'Active Foundation',
    active: true,
    icon: Factory,
  },
  {
    index: '04',
    title: 'Production Lots',
    source: 'Mass & Piece-Count Balances',
    status: 'Active Foundation',
    active: true,
    icon: Boxes,
  },
  {
    index: '05',
    title: 'Traceability Events',
    source: 'SHA-256 Event Chain',
    status: 'Active Foundation',
    active: true,
    icon: GitBranch,
  },
  {
    index: '06',
    title: 'Evidence & Certifications',
    source: 'Audit & Scope Records',
    status: 'Planned Input',
    active: false,
    icon: Award,
  },
  {
    index: '07',
    title: 'Environmental Information',
    source: 'Water, Energy & CO2e Allocation',
    status: 'Planned Input',
    active: false,
    icon: Leaf,
  },
  {
    index: '08',
    title: 'Digital Product Information',
    source: 'Public-Safe Snapshot & Carrier',
    status: 'Under Development',
    active: false,
    icon: QrCode,
  },
] as const;

const CONCEPTUAL_SCHEMA_FIELDS = [
  {
    section: 'Garment Identity',
    field: 'Product Style & Garment Lot Code',
    visibility: 'Public-Safe',
  },
  {
    section: 'Material Composition',
    field: 'Verified Fiber Inputs & Mass Allocation',
    visibility: 'Public-Safe',
  },
  {
    section: 'Manufacturing Provenance',
    field: 'Participating Facility Regions & Process Chain',
    visibility: 'Public-Safe',
  },
  {
    section: 'Chain Verification',
    field: 'Finalized Process Sequence Digest',
    visibility: 'Public-Safe',
  },
  {
    section: 'Commercial & Site Privacy',
    field: 'Exact Addresses, Unit Pricing & Contract Refs',
    visibility: 'Redacted by Policy',
  },
] as const;

export function DigitalProductPassportsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Digital Product Passports"
        description="Public-safe Digital Product Passport publishing, versioned provenance snapshots, and structured garment disclosure."
        breadcrumbs={[
          { label: 'Dashboard', to: '/' },
          { label: 'Digital Product Passports' },
        ]}
        actions={
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--tt-border-strong)] bg-[var(--tt-surface)] px-3.5 py-2 text-sm font-medium text-[var(--tt-text-secondary)] shadow-[var(--tt-shadow-card)] transition-colors hover:bg-[var(--tt-surface-elevated)] hover:text-[var(--tt-text)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
          >
            <ArrowLeft className="h-4 w-4 text-[var(--tt-text-muted)]" aria-hidden="true" />
            Back to Dashboard
          </Link>
        }
      />

      {/* Editorial Lead Story */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="tt-weave-pattern flex flex-col justify-between rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] p-6 shadow-[var(--tt-shadow-card)] sm:p-7 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--tt-border)] pb-4">
              <span className="text-xs font-semibold tracking-wider text-[var(--tt-copper-text)] uppercase">
                Digital Product Passports in the Supply Chain
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-[#E5C8B5] bg-[var(--tt-copper-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--tt-copper-text)] dark:border-[#5D4334]">
                <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Under Development
              </span>
            </div>

            <h2 className="mt-4 font-display text-xl font-bold tracking-tight text-[var(--tt-text)] sm:text-2xl">
              Assembling verifiable garment passports from upstream registry records
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--tt-text-secondary)]">
              A Digital Product Passport aggregates verified supply-chain parties, manufacturing
              facilities, production lots, and hash-chained transformation events into a
              consumer- and regulator-ready record—while automatically excluding confidential pricing,
              contracts, and exact facility coordinates. Passport publishing endpoints are under
              development; no live QR codes or issued passports are generated here.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[var(--tt-border)] pt-5">
            <Link
              to="/production-lots"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[var(--tt-accent)] px-4 py-2 text-xs font-semibold text-[var(--tt-accent-fg)] transition-colors hover:bg-[var(--tt-accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tt-ring)]"
            >
              Inspect Garment Lots
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              to="/traceability"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--tt-border-strong)] bg-[var(--tt-surface)] px-3.5 py-2 text-xs font-medium text-[var(--tt-text-secondary)] transition-colors hover:bg-[var(--tt-surface-elevated)] hover:text-[var(--tt-text)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
            >
              View Process Ledger
            </Link>
          </div>
        </div>

        <figure className="relative overflow-hidden rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface-elevated)] shadow-[var(--tt-shadow-card)] lg:col-span-5">
          <div className="relative h-full min-h-[240px] w-full">
            <img
              src={garmentPassportImg}
              alt="Folded organic cotton garment resting beside woven fabric swatches and thread spools"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#102D27]/85 via-[#102D27]/25 to-transparent"
            />
            <figcaption className="absolute inset-x-0 bottom-0 p-5">
              <p className="text-[11px] font-semibold tracking-wider text-[#DDA786] uppercase">
                Public-Safe Disclosure Target
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#F7F5EF]">
                Structured product provenance connects physical garment batches to traceable upstream
                transformations.
              </p>
            </figcaption>
          </div>
        </figure>
      </section>

      {/* Physical-to-Digital Bridge */}
      <SupplyChainBridgeVisual variant="passport" />

      {/* 8-Layer Provenance Schema + Conceptual Passport Preview */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 8 Layers */}
        <div className="rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] p-5 shadow-[var(--tt-shadow-card)] sm:p-6 lg:col-span-7">
          <div className="border-b border-[var(--tt-border)] pb-4">
            <h2 className="text-base font-semibold text-[var(--tt-text)]">
              Supply-Chain Data Layers Supporting Future Passports
            </h2>
            <p className="mt-0.5 text-xs text-[var(--tt-text-muted)]">
              Five active registry layers already collect source provenance; three downstream layers
              are planned
            </p>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {PASSPORT_LAYERS.map((layer) => {
              const Icon = layer.icon;
              return (
                <div
                  key={layer.index}
                  className={`flex items-start gap-3 rounded-lg border p-3.5 ${
                    layer.active
                      ? 'border-[var(--tt-border)] bg-[var(--tt-surface-warm)]'
                      : 'border-dashed border-[var(--tt-border-strong)] bg-[var(--tt-bg-subtle)]/50'
                  }`}
                >
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md border ${
                      layer.active
                        ? 'border-[var(--tt-border)] bg-[var(--tt-surface)] text-[var(--tt-accent)]'
                        : 'border-[var(--tt-border)] bg-[var(--tt-surface)] text-[var(--tt-copper-text)]'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-[var(--tt-text-muted)] tabular-nums">
                        {layer.index}
                      </span>
                      <span
                        className={`text-[11px] font-medium ${
                          layer.active
                            ? 'text-[var(--tt-sage-text)]'
                            : 'text-[var(--tt-copper-text)]'
                        }`}
                      >
                        {layer.status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm font-semibold text-[var(--tt-text)]">
                      {layer.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--tt-text-muted)]">{layer.source}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Conceptual Passport Structure Preview */}
        <div className="flex flex-col justify-between rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] p-5 shadow-[var(--tt-shadow-card)] sm:p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2 border-b border-[var(--tt-border)] pb-4">
              <div>
                <h2 className="text-base font-semibold text-[var(--tt-text)]">
                  Conceptual Passport Payload Structure
                </h2>
                <p className="mt-0.5 text-xs text-[var(--tt-text-muted)]">
                  Illustrative schema outline · No live product passport issued
                </p>
              </div>
              <Lock className="h-4 w-4 shrink-0 text-[var(--tt-accent)]" aria-hidden="true" />
            </div>

            <div className="mt-4 divide-y divide-[var(--tt-border)] rounded-lg border border-dashed border-[var(--tt-border-strong)] bg-[var(--tt-surface-warm)]/60">
              {CONCEPTUAL_SCHEMA_FIELDS.map((row) => (
                <div
                  key={row.section}
                  className="flex items-start justify-between gap-3 px-4 py-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[var(--tt-text)]">{row.section}</p>
                    <p className="mt-0.5 text-[var(--tt-text-secondary)]">{row.field}</p>
                  </div>
                  <span
                    className={`shrink-0 whitespace-nowrap font-medium ${
                      row.visibility === 'Redacted by Policy'
                        ? 'text-[var(--tt-copper-text)]'
                        : 'text-[var(--tt-sage-text)]'
                    }`}
                  >
                    {row.visibility}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <p className="mt-4 rounded-lg border border-[var(--tt-border)] bg-[var(--tt-surface-warm)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--tt-text-muted)]">
            Confidential commercial attributes (unit prices, currency, contract references, and
            exact facility addresses) are excluded by design from all public passport views.
          </p>
        </div>
      </section>
    </div>
  );
}
