import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  CloudCog,
  Droplets,
  Flame,
  Layers,
  Scale,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import dyeFiberImg from '../assets/images/sustainable_dye_fiber_1797319901898.jpg';

const IMPACT_DIMENSIONS = [
  {
    title: 'Water Consumption',
    scope: 'Process & wet-treatment intensity (L / kg)',
    detail:
      'Captures facility-level water withdrawal and effluent intensity across dyeing, washing, and finishing runs.',
    icon: Droplets,
  },
  {
    title: 'Energy Consumption',
    scope: 'Thermal & electrical demand (kWh / MJ)',
    detail:
      'Tracks steam, thermal heating, and grid or renewable electricity inputs per production line or facility period.',
    icon: Flame,
  },
  {
    title: 'CO2e Emissions',
    scope: 'Allocated greenhouse gas footprint (kg CO2e)',
    detail:
      'Applies verified emission factors to material quantities and transformation events for lot-level attribution.',
    icon: CloudCog,
  },
] as const;

const ACCOUNTING_FLOW = [
  {
    step: 'Input Layer',
    title: 'Production Processes & Material Quantities',
    detail:
      'Draws verified lot mass (kg), piece counts, and transformation event types from the active ThreadTrace registry.',
    icon: Layers,
  },
  {
    step: 'Allocation Layer',
    title: 'Mass & Process Allocation Methods',
    detail:
      'Distributes facility utility measurements across concurrent production lots using mass-balance or process-specific rules.',
    icon: Scale,
  },
] as const;

export function EnvironmentalFootprintPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Environmental Footprint"
        description="Process-level water, energy, and greenhouse gas accounting across garment manufacturing stages."
        breadcrumbs={[
          { label: 'Dashboard', to: '/' },
          { label: 'Environmental Footprint' },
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

      {/* Left Editorial Fiber Image + Right Boundary Summary */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <figure className="relative overflow-hidden rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface-elevated)] shadow-[var(--tt-shadow-card)] lg:col-span-5">
          <div className="relative h-full min-h-[240px] w-full">
            <img
              src={dyeFiberImg}
              alt="Raw organic cotton bolls, undyed linen yarn skeins, and natural botanical dye swatches"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#102D27]/85 via-[#102D27]/25 to-transparent"
            />
            <figcaption className="absolute inset-x-0 bottom-0 p-5">
              <p className="text-[11px] font-semibold tracking-wider text-[#DDA786] uppercase">
                Material &amp; Dye Intensity
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#F7F5EF]">
                Lifecycle impact allocation depends on verified fiber origins, wet-processing runs,
                and facility energy boundaries.
              </p>
            </figcaption>
          </div>
        </figure>

        <div className="flex flex-col justify-between rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] p-6 shadow-[var(--tt-shadow-card)] sm:p-7 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--tt-border)] pb-4">
              <span className="text-xs font-semibold tracking-wider text-[var(--tt-copper-text)] uppercase">
                Impact Accounting Framework
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-[#E5C8B5] bg-[var(--tt-copper-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--tt-copper-text)] dark:border-[#5D4334]">
                <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Planned
              </span>
            </div>

            <h2 className="mt-4 font-display text-xl font-bold tracking-tight text-[var(--tt-text)]">
              Connecting lot mass balances to resource and emissions accounting
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--tt-text-secondary)]">
              Environmental footprint calculation builds directly on production lots and process
              events already tracked in ThreadTrace. Impact calculation services are planned for a
              future release; no estimated scores, synthetic carbon values, or unverified impact
              claims are generated here.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[var(--tt-border)] pt-5">
            <Link
              to="/traceability"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[var(--tt-accent)] px-4 py-2 text-xs font-semibold text-[var(--tt-accent-fg)] transition-colors hover:bg-[var(--tt-accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tt-ring)]"
            >
              Open Traceability Ledger
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              to="/facilities"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--tt-border-strong)] bg-[var(--tt-surface)] px-3.5 py-2 text-xs font-medium text-[var(--tt-text-secondary)] transition-colors hover:bg-[var(--tt-surface-elevated)] hover:text-[var(--tt-text)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
            >
              Review Facilities
            </Link>
          </div>
        </div>
      </section>

      {/* Conceptual Accounting Diagram */}
      <section className="rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] p-5 shadow-[var(--tt-shadow-card)] sm:p-6">
        <div className="flex flex-col justify-between gap-2 border-b border-[var(--tt-border)] pb-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-base font-semibold text-[var(--tt-text)]">
              Conceptual Allocation Model
            </h2>
            <p className="mt-0.5 text-xs text-[var(--tt-text-muted)]">
              Illustrative relationship between active production records, allocation rules, and
              future environmental impact dimensions
            </p>
          </div>
          <span className="text-xs text-[var(--tt-text-muted)]">
            Illustrative model · No live telemetry
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Input & Allocation Columns */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-5">
            {ACCOUNTING_FLOW.map((block) => {
              const Icon = block.icon;
              return (
                <div
                  key={block.title}
                  className="flex flex-col justify-between rounded-lg border border-[var(--tt-border)] bg-[var(--tt-surface-warm)] p-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-[var(--tt-sage-text)] uppercase">
                        {block.step}
                      </span>
                      <Icon className="h-4 w-4 text-[var(--tt-accent)]" aria-hidden="true" />
                    </div>
                    <h3 className="mt-2.5 text-sm font-semibold text-[var(--tt-text)]">
                      {block.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--tt-text-secondary)]">
                      {block.detail}
                    </p>
                  </div>
                  <p className="mt-4 border-t border-[var(--tt-border)] pt-2.5 text-[11px] font-medium text-[var(--tt-sage-text)]">
                    Grounded in active lot &amp; event data
                  </p>
                </div>
              );
            })}
          </div>

          {/* Target Output Dimensions */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-7">
            {IMPACT_DIMENSIONS.map((dim) => {
              const Icon = dim.icon;
              return (
                <div
                  key={dim.title}
                  className="flex flex-col justify-between rounded-lg border border-dashed border-[var(--tt-border-strong)] bg-[var(--tt-bg-subtle)]/55 p-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-md border border-[var(--tt-border)] bg-[var(--tt-surface)] text-[var(--tt-copper-text)]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <span className="text-[11px] font-medium text-[var(--tt-copper-text)]">
                        Planned
                      </span>
                    </div>
                    <h3 className="mt-3 text-sm font-semibold text-[var(--tt-text)]">{dim.title}</h3>
                    <p className="mt-0.5 font-mono text-[11px] text-[var(--tt-text-muted)]">
                      {dim.scope}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--tt-text-secondary)]">
                      {dim.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
