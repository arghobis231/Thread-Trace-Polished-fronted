import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Factory, Pencil } from 'lucide-react';
import { organizationsApi } from '../../api/organizations';
import { Modal } from '../../components/Modal';
import { StatusIndicator } from '../../components/StatusIndicator';
import { ErrorBanner } from '../../components/DataStates';
import { ConfidentialNotice } from '../../components/ConfidentialNotice';
import { formatDateTime, formatEnumLabel } from '../../utils/formatters';
import type { Organization } from '../../types/api';

interface OrganizationDetailModalProps {
  organizationId: string | null;
  onClose: () => void;
  onEdit: (org: Organization) => void;
}

export function OrganizationDetailModal({
  organizationId,
  onClose,
  onEdit,
}: OrganizationDetailModalProps) {
  const [org, setOrg] = useState<Organization | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!organizationId) {
      setOrg(null);
      setError(null);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    organizationsApi
      .getById(organizationId, controller.signal)
      .then((data) => {
        setOrg(data);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Unable to load organization details.');
      })
      .finally(() => {
        setLoading(false);
      });

    return () => controller.abort();
  }, [organizationId]);

  return (
    <Modal
      open={Boolean(organizationId)}
      onClose={onClose}
      title={org?.displayName || 'Organization Details'}
      subtitle={org ? `${org.orgCode} · ${formatEnumLabel(org.orgType)}` : undefined}
      footer={
        org ? (
          <>
            <Link
              to={`/facilities?organizationId=${encodeURIComponent(org.id)}`}
              onClick={onClose}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--tt-border-strong)] bg-[var(--tt-surface)] px-3.5 py-2 text-sm font-medium text-[var(--tt-text-secondary)] transition-colors hover:bg-[var(--tt-surface-elevated)] hover:text-[var(--tt-text)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
            >
              <Factory className="h-4 w-4 text-[var(--tt-text-muted)]" aria-hidden="true" />
              View Facilities
            </Link>
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(org);
              }}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[var(--tt-accent)] px-4 py-2 text-sm font-semibold text-[var(--tt-accent-fg)] transition-colors hover:bg-[var(--tt-accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tt-ring)]"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              Edit Organization
            </button>
          </>
        ) : undefined
      }
    >
      {loading && (
        <div className="space-y-4 py-1" aria-busy="true" aria-label="Loading organization details">
          <div className="h-16 w-full animate-pulse rounded-lg bg-[var(--tt-surface-elevated)]" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="h-10 animate-pulse rounded bg-[var(--tt-surface-elevated)]" />
            <div className="h-10 animate-pulse rounded bg-[var(--tt-surface-elevated)]" />
            <div className="h-10 animate-pulse rounded bg-[var(--tt-surface-elevated)]" />
            <div className="h-10 animate-pulse rounded bg-[var(--tt-surface-elevated)]" />
          </div>
        </div>
      )}

      {error && (
        <ErrorBanner
          title="Could not load organization"
          message={error}
          endpoint={organizationId ? `/api/party/organizations/${organizationId}` : undefined}
        />
      )}

      {!loading && !error && org && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--tt-border)] bg-[var(--tt-surface-warm)] px-4 py-3">
            <div className="min-w-0">
              <p className="text-xs font-medium text-[var(--tt-text-muted)]">Legal Name</p>
              <p className="mt-0.5 text-sm font-semibold text-[var(--tt-text)]">{org.legalName}</p>
            </div>
            <StatusIndicator status={org.status} />
          </div>

          <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-[var(--tt-text-muted)]">Organization ID</dt>
              <dd className="mt-1 break-all font-mono text-xs text-[var(--tt-text-secondary)]">
                {org.id}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[var(--tt-text-muted)]">Organization Code</dt>
              <dd className="mt-1 font-mono text-sm text-[var(--tt-text)]">{org.orgCode}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[var(--tt-text-muted)]">Organization Type</dt>
              <dd className="mt-1 text-sm text-[var(--tt-text)]">
                {formatEnumLabel(org.orgType)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[var(--tt-text-muted)]">
                Country &amp; Public Region
              </dt>
              <dd className="mt-1 text-sm text-[var(--tt-text)]">
                <span className="font-mono">{org.countryCode}</span>
                <span className="mx-1.5 text-[var(--tt-border-strong)]" aria-hidden="true">
                  ·
                </span>
                <span>{org.publicRegionLabel || '—'}</span>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[var(--tt-text-muted)]">Created At</dt>
              <dd className="mt-1 text-sm text-[var(--tt-text-secondary)] tabular-nums">
                {formatDateTime(org.createdAt)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[var(--tt-text-muted)]">Last Updated</dt>
              <dd className="mt-1 text-sm text-[var(--tt-text-secondary)] tabular-nums">
                {formatDateTime(org.updatedAt)}
              </dd>
            </div>
          </dl>

          <ConfidentialNotice fields={['confidentialHqAddress']} />
        </div>
      )}
    </Modal>
  );
}
