import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  FileText,
  ListChecks,
  TableProperties,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';

const INGESTION_STAGES = [
  {
    step: '01',
    title: 'CSV & Excel Intake',
    detail: 'Accept standardized CSV and XLSX production templates from partner factories.',
    icon: FileSpreadsheet,
  },
  {
    step: '02',
    title: 'Schema & Row Validation',
    detail: 'Verify UUID references, ISO country codes, positive lot mass rules, and enums.',
    icon: ListChecks,
  },
  {
    step: '03',
    title: 'Import Review & Staging',
    detail: 'Inspect parsed batches and resolve conflicts prior to registry persistence.',
    icon: TableProperties,
  },
  {
    step: '04',
    title: 'Rejected-Row Reporting',
    detail: 'Export row-level error summaries with exact column diagnostics for correction.',
    icon: AlertCircle,
  },
] as const;

const PLANNED_TARGET_MAPPINGS = [
  {
    format: 'Facility Production Runs (.csv / .xlsx)',
    target: 'Production Lots',
    validation: 'Brand UUID, Facility UUID, Lot Kind, Allocation Method, Mass (kg)',
    route: '/production-lots',
  },
  {
    format: 'Transformation & Yield Logs (.csv)',
    target: 'Traceability Events',
    validation: 'Input/Output Lot codes, Process Type, Loss Mass, Timestamp',
    route: '/traceability',
  },
  {
    format: 'Supplier & Mill Onboarding Sheets (.xlsx)',
    target: 'Organizations & Facilities',
    validation: 'Org Code, Legal Name, Country ISO-2, Confidential Field Exclusion',
    route: '/organizations',
  },
] as const;

export function FactoryImportsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Factory Imports"
        description="Structured CSV and Excel batch ingestion, row-level validation, and staged import review for factory production logs."
        breadcrumbs={[
          { label: 'Dashboard', to: '/' },
          { label: 'Factory Imports' },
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

      {/* Top Status & Pipeline Summary */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] p-6 shadow-[var(--tt-shadow-card)] sm:p-7 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--tt-border)] pb-4">
              <span className="text-xs font-semibold tracking-wider text-[var(--tt-copper-text)] uppercase">
                Structured Data Onboarding
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-[#E5C8B5] bg-[var(--tt-copper-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--tt-copper-text)] dark:border-[#5D4334]">
                <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Not Yet Available
              </span>
            </div>

            <h2 className="mt-4 font-display text-xl font-bold tracking-tight text-[var(--tt-text)]">
              Batch spreadsheet onboarding for high-volume factory operations
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--tt-text-secondary)]">
              Factory Imports is planned to streamline bulk CSV and Excel ingestion with staged
              validation and rejected-row diagnostics before committing records. Batch upload and
              parsing services are not yet active; records can currently be registered directly
              through Organizations, Facilities, Production Lots, and Traceability.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[var(--tt-border)] pt-5">
            <Link
              to="/production-lots"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[var(--tt-accent)] px-4 py-2 text-xs font-semibold text-[var(--tt-accent-fg)] transition-colors hover:bg-[var(--tt-accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tt-ring)]"
            >
              Register Production Lots
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              to="/facilities"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--tt-border-strong)] bg-[var(--tt-surface)] px-3.5 py-2 text-xs font-medium text-[var(--tt-text-secondary)] transition-colors hover:bg-[var(--tt-surface-elevated)] hover:text-[var(--tt-text)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
            >
              Manage Facilities
            </Link>
          </div>
        </div>

        {/* Non-interactive Ingestion Architecture Summary Card */}
        <div className="flex flex-col justify-between rounded-xl border border-dashed border-[var(--tt-border-strong)] bg-[var(--tt-surface-warm)] p-6 lg:col-span-5">
          <div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--tt-border)] bg-[var(--tt-surface)] text-[var(--tt-accent)]">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="mt-4 text-xs font-semibold tracking-wider text-[var(--tt-copper-text)] uppercase">
              Planned Ingestion Architecture
            </p>
            <h3 className="mt-1 font-display text-base font-semibold text-[var(--tt-text)]">
              Staged Validation Guardrails
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--tt-text-secondary)]">
              Every uploaded spreadsheet will pass structural validation, confidentiality field
              screening, and lot-balance verification before any record enters the active
              supply-chain ledger.
            </p>
          </div>

          <ul className="mt-5 space-y-2 border-t border-[var(--tt-border)] pt-4 text-xs text-[var(--tt-text-secondary)]">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--tt-sage-text)]" aria-hidden="true" />
              Strict rejection of prohibited commercial pricing columns
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--tt-sage-text)]" aria-hidden="true" />
              Row-level error export without partial ledger corruption
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--tt-sage-text)]" aria-hidden="true" />
              Operator sign-off required prior to batch commit
            </li>
          </ul>
        </div>
      </section>

      {/* 4-Stage Pipeline */}
      <section className="rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] p-5 shadow-[var(--tt-shadow-card)] sm:p-6">
        <div className="border-b border-[var(--tt-border)] pb-4">
          <h2 className="text-base font-semibold text-[var(--tt-text)]">
            Planned Batch Ingestion Workflow
          </h2>
          <p className="mt-0.5 text-xs text-[var(--tt-text-muted)]">
            Four-step validation pipeline designed for CSV and Excel factory submissions
          </p>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {INGESTION_STAGES.map((stage) => {
            const Icon = stage.icon;
            return (
              <div
                key={stage.step}
                className="rounded-lg border border-[var(--tt-border)] bg-[var(--tt-surface-warm)]/65 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[var(--tt-copper-text)] tabular-nums">
                    {stage.step}
                  </span>
                  <Icon className="h-4 w-4 text-[var(--tt-accent)]" aria-hidden="true" />
                </div>
                <h3 className="mt-2.5 text-sm font-semibold text-[var(--tt-text)]">{stage.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--tt-text-secondary)]">
                  {stage.detail}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Planned Template & Validation Mapping Table */}
      <section className="overflow-hidden rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] shadow-[var(--tt-shadow-card)]">
        <div className="border-b border-[var(--tt-border)] bg-[var(--tt-surface-warm)] px-6 py-4">
          <h2 className="text-base font-semibold text-[var(--tt-text)]">
            Planned Onboarding Templates &amp; Target Modules
          </h2>
          <p className="mt-0.5 text-xs text-[var(--tt-text-muted)]">
            Static schema mapping reference showing which active modules correspond to future batch
            templates
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--tt-border)] bg-[var(--tt-surface-warm)] text-xs font-semibold text-[var(--tt-text-secondary)]">
                <th className="px-6 py-3">Planned Input Template</th>
                <th className="px-6 py-3">Target Registry Module</th>
                <th className="px-6 py-3">Validation Rules</th>
                <th className="px-6 py-3 text-right">Active Entry</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--tt-border)]">
              {PLANNED_TARGET_MAPPINGS.map((row) => (
                <tr key={row.format} className="transition-colors hover:bg-[var(--tt-surface-warm)]">
                  <td className="px-6 py-3.5 font-medium text-[var(--tt-text)]">{row.format}</td>
                  <td className="px-6 py-3.5 text-[var(--tt-text-secondary)]">{row.target}</td>
                  <td className="px-6 py-3.5 text-xs text-[var(--tt-text-muted)]">
                    {row.validation}
                  </td>
                  <td className="whitespace-nowrap px-6 py-3.5 text-right">
                    <Link
                      to={row.route}
                      className="inline-flex items-center gap-1 rounded-md border border-[var(--tt-border-strong)] bg-[var(--tt-surface)] px-2.5 py-1 text-xs font-medium text-[var(--tt-text-secondary)] transition-colors hover:bg-[var(--tt-surface-elevated)] hover:text-[var(--tt-text)]"
                    >
                      Open {row.target}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
