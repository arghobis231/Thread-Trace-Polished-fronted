import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity } from 'lucide-react';
import { facilitiesApi } from '../../api/facilities';
import { Modal } from '../../components/Modal';
import { StatusIndicator } from '../../components/StatusIndicator';
import { ErrorBanner } from '../../components/DataStates';
import { ConfidentialNotice } from '../../components/ConfidentialNotice';
import { formatDateTime, formatEnumLabel } from '../../utils/formatters';
import type { Facility, Organization } from '../../types/api';

interface FacilityDetailModalProps {
  facilityId: string | null;
  organizationsMap: Map<string, Organization>;
  onClose: () => void;
}

export function FacilityDetailModal({
  facilityId,
  organizationsMap,
  onClose,
}: FacilityDetailModalProps) {
  const [facility, setFacility] = useState<Facility | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!facilityId) {
      setFacility(null);
      setError(null);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    facilitiesApi
      .getById(facilityId, controller.signal)
      .then((data) => {
        setFacility(data);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Unable to load facility details.');
      })
      .finally(() => {
        setLoading(false);
      });

    return () => controller.abort();
  }, [facilityId]);

  const associatedOrg = facility ? organizationsMap.get(facility.organizationId) : undefined;

  return (
    <Modal
      open={Boolean(facilityId)}
      onClose={onClose}
      title={facility?.facilityName || 'Facility Details'}
      subtitle={
        facility ? `${facility.facilityCode} · ${formatEnumLabel(facility.facilityType)}` : undefined
      }
      footer={
        facility ? (
          <Link
            to={`/production-lines?facilityId=${encodeURIComponent(facility.id)}`}
            onClick={onClose}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[var(--tt-accent)] px-4 py-2 text-sm font-semibold text-[var(--tt-accent-fg)] transition-colors hover:bg-[var(--tt-accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tt-ring)]"
          >
            <Activity className="h-4 w-4" aria-hidden="true" />
            View Production Lines
          </Link>
        ) : undefined
      }
    >
      {loading && (
        <div className="space-y-4 py-1" aria-busy="true" aria-label="Loading facility details">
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
          title="Could not load facility"
          message={error}
          endpoint={facilityId ? `/api/party/facilities/${facilityId}` : undefined}
        />
      )}

      {!loading && !error && facility && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--tt-border)] bg-[var(--tt-surface-warm)] px-4 py-3">
            <div className="min-w-0">
              <p className="text-xs font-medium text-[var(--tt-text-muted)]">
                Associated Organization
              </p>
              <p className="mt-0.5 text-sm font-semibold text-[var(--tt-text)]">
                {associatedOrg ? (
                  <>
                    {associatedOrg.displayName}{' '}
                    <span className="font-mono text-xs font-normal text-[var(--tt-text-muted)]">
                      ({associatedOrg.orgCode})
                    </span>
                  </>
                ) : (
                  <span className="font-mono text-xs">{facility.organizationId}</span>
                )}
              </p>
            </div>
            <StatusIndicator status={facility.status} />
          </div>

          <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-[var(--tt-text-muted)]">Facility ID</dt>
              <dd className="mt-1 break-all font-mono text-xs text-[var(--tt-text-secondary)]">
                {facility.id}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[var(--tt-text-muted)]">Organization ID</dt>
              <dd className="mt-1 break-all font-mono text-xs text-[var(--tt-text-secondary)]">
                {facility.organizationId}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[var(--tt-text-muted)]">Facility Code</dt>
              <dd className="mt-1 font-mono text-sm text-[var(--tt-text)]">
                {facility.facilityCode}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[var(--tt-text-muted)]">Facility Type</dt>
              <dd className="mt-1 text-sm text-[var(--tt-text)]">
                {formatEnumLabel(facility.facilityType)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[var(--tt-text-muted)]">
                Country &amp; Public Region
              </dt>
              <dd className="mt-1 text-sm text-[var(--tt-text)]">
                <span className="font-mono">{facility.countryCode}</span>
                <span className="mx-1.5 text-[var(--tt-border-strong)]" aria-hidden="true">
                  ·
                </span>
                <span>{facility.publicRegionLabel || '—'}</span>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[var(--tt-text-muted)]">Last Updated</dt>
              <dd className="mt-1 text-sm text-[var(--tt-text-secondary)] tabular-nums">
                {formatDateTime(facility.updatedAt)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[var(--tt-text-muted)]">Created At</dt>
              <dd className="mt-1 text-sm text-[var(--tt-text-secondary)] tabular-nums">
                {formatDateTime(facility.createdAt)}
              </dd>
            </div>
          </dl>

          <ConfidentialNotice
            fields={['confidentialExactAddress', 'confidentialWorkerCount']}
          />
        </div>
      )}
    </Modal>
  );
}
