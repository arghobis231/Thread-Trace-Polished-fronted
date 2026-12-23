import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileCheck2,
  FolderArchive,
  Link2,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import qualityAuditImg from '../assets/images/textile_quality_audit_1797319901512.jpg';

const PLANNED_PILLARS = [
  {
    title: 'Certificate Records',
    detail:
      'Structured registry schemas for textile scope and transaction certificates such as GOTS, OEKO-TEX Standard 100, and GRS.',
    icon: Award,
  },
  {
    title: 'Evidence Documentation',
    detail:
      'Attach verifiable mill test reports, fiber composition declarations, and third-party inspection records directly to supply-chain entities.',
    icon: FileCheck2,
  },
  {
    title: 'Supporting Documentation',
    detail:
      'Maintain supplementary chain-of-custody records, shipping manifests, and lab compliance attestations with immutable references.',
    icon: FolderArchive,
  },
  {
    title: 'Verification & Review Workflow',
    detail:
      'Auditor sign-off queue with status transitions, reviewer notes, and timestamped approval or rejection tracking.',
    icon: ClipboardCheck,
  },
  {
    title: 'Expiry Monitoring',
    detail:
      'Automated validity window tracking across active facility and material certifications before renewal deadlines lapse.',
    icon: CalendarClock,
  },
  {
    title: 'Lot & Organization Association',
    detail:
      'Link verified certificates directly to registered organizations, facilities, and production lots without exposing commercial terms.',
    icon: Link2,
  },
] as const;

const REVIEW_LIFECYCLE = [
  {
    step: '01',
    title: 'Document Submission',
    summary: 'Attach certificate metadata, issuing body reference, and scope coverage.',
  },
  {
    step: '02',
    title: 'Verification Review',
    summary: 'Authorized compliance reviewers validate issuer credentials and lot coverage.',
  },
  {
    step: '03',
    title: 'Validity Monitoring',
    summary: 'Track issue dates, scope boundaries, and upcoming certificate renewals.',
  },
  {
    step: '04',
    title: 'Provenance Association',
    summary: 'Reference verified evidence across active production lots and supply-chain parties.',
  },
] as const;

export function EvidenceCertificatesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Evidence & Certificates"
        description="Structured verification evidence, textile certification records, and audit documentation linked to supply-chain parties and production lots."
        breadcrumbs={[
          { label: 'Dashboard', to: '/' },
          { label: 'Evidence & Certificates' },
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

      {/* Editorial Overview + Audit Context Image */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] p-6 shadow-[var(--tt-shadow-card)] sm:p-7 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--tt-border)] pb-4">
              <span className="text-xs font-semibold tracking-wider text-[var(--tt-copper-text)] uppercase">
                Compliance Documentation Architecture
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-[#E5C8B5] bg-[var(--tt-copper-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--tt-copper-text)] dark:border-[#5D4334]">
                <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Planned
              </span>
            </div>

            <h2 className="mt-4 font-display text-xl font-bold tracking-tight text-[var(--tt-text)]">
              Centralized audit evidence anchored to real lot and party records
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--tt-text-secondary)]">
              This capability is planned for a future release to store verifiable compliance
              documents, third-party textile certificates, and renewal schedules alongside active
              ThreadTrace registry records. Certificate storage and document review endpoints are
              not yet active, and no synthetic certification claims are displayed.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[var(--tt-border)] pt-5">
            <Link
              to="/organizations"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[var(--tt-accent)] px-4 py-2 text-xs font-semibold text-[var(--tt-accent-fg)] transition-colors hover:bg-[var(--tt-accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tt-ring)]"
            >
              Manage Organizations
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              to="/production-lots"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--tt-border-strong)] bg-[var(--tt-surface)] px-3.5 py-2 text-xs font-medium text-[var(--tt-text-secondary)] transition-colors hover:bg-[var(--tt-surface-elevated)] hover:text-[var(--tt-text)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
            >
              Inspect Production Lots
            </Link>
          </div>
        </div>

        <figure className="relative overflow-hidden rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface-elevated)] shadow-[var(--tt-shadow-card)] lg:col-span-5">
          <div className="relative h-full min-h-[230px] w-full">
            <img
              src={qualityAuditImg}
              alt="Textile quality inspection desk with natural linen swatches and brass shears"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#102D27]/85 via-[#102D27]/25 to-transparent"
            />
            <figcaption className="absolute inset-x-0 bottom-0 p-5">
              <p className="text-[11px] font-semibold tracking-wider text-[#DDA786] uppercase">
                Verification Discipline
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#F7F5EF]">
                Future compliance records will pair physical fabric testing and third-party
                certificates directly with lot provenance.
              </p>
            </figcaption>
          </div>
        </figure>
      </section>

      {/* Planned Verification Review Lifecycle */}
      <section className="rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] p-5 shadow-[var(--tt-shadow-card)] sm:p-6">
        <div className="flex flex-col justify-between gap-1 border-b border-[var(--tt-border)] pb-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-base font-semibold text-[var(--tt-text)]">
              Planned Verification &amp; Review Workflow
            </h2>
            <p className="mt-0.5 text-xs text-[var(--tt-text-muted)]">
              Intended lifecycle once document submission and verification services are enabled
            </p>
          </div>
          <span className="text-xs text-[var(--tt-text-muted)]">4-stage review architecture</span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {REVIEW_LIFECYCLE.map((stage) => (
            <div
              key={stage.step}
              className="rounded-lg border border-dashed border-[var(--tt-border-strong)] bg-[var(--tt-surface-warm)]/65 p-4"
            >
              <span className="font-mono text-xs font-semibold text-[var(--tt-copper-text)] tabular-nums">
                {stage.step}
              </span>
              <h3 className="mt-2 text-sm font-semibold text-[var(--tt-text)]">{stage.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--tt-text-secondary)]">
                {stage.summary}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 6 Planned Capability Pillars */}
      <section className="rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] p-5 shadow-[var(--tt-shadow-card)] sm:p-6">
        <div className="border-b border-[var(--tt-border)] pb-4">
          <h2 className="text-base font-semibold text-[var(--tt-text)]">
            Planned Module Capabilities
          </h2>
          <p className="mt-0.5 text-xs text-[var(--tt-text-muted)]">
            Functional areas designed to integrate with active Organizations, Facilities, and
            Production Lots
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {PLANNED_PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex flex-col justify-between rounded-lg border border-[var(--tt-border)] bg-[var(--tt-surface-warm)]/50 p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--tt-border)] bg-[var(--tt-surface)] text-[var(--tt-accent)]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <span className="text-[11px] font-medium text-[var(--tt-copper-text)]">
                      Planned
                    </span>
                  </div>
                  <h3 className="mt-3 text-sm font-semibold text-[var(--tt-text)]">{item.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--tt-text-secondary)]">
                    {item.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex items-center gap-2 rounded-lg border border-[var(--tt-border)] bg-[var(--tt-surface-warm)] px-4 py-3 text-xs text-[var(--tt-text-secondary)]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--tt-sage-text)]" aria-hidden="true" />
          <span>
            Active prerequisites available now: register parties under Organizations and material or
            garment lots under Production Lots.
          </span>
        </div>
      </section>
    </div>
  );
}
