import { useEffect, useState } from 'react';
import { productionLinesApi } from '../../api/productionLines';
import { Modal } from '../../components/Modal';
import { StatusIndicator } from '../../components/StatusIndicator';
import { ErrorBanner } from '../../components/DataStates';
import { formatDateTime, formatEnumLabel } from '../../utils/formatters';
import type { Facility, ProductionLine } from '../../types/api';

interface ProductionLineDetailModalProps {
  productionLineId: string | null;
  fallbackFacilityId?: string;
  facilitiesMap: Map<string, Facility>;
  onClose: () => void;
}

export function ProductionLineDetailModal({
  productionLineId,
  fallbackFacilityId,
  facilitiesMap,
  onClose,
}: ProductionLineDetailModalProps) {
  const [line, setLine] = useState<ProductionLine | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!productionLineId) {
      setLine(null);
      setError(null);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    productionLinesApi
      .getById(productionLineId, controller.signal)
      .then((data) => {
        setLine(data);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Unable to load production line details.');
      })
      .finally(() => {
        setLoading(false);
      });

    return () => controller.abort();
  }, [productionLineId]);

  const resolvedFacilityId = line?.facilityId || fallbackFacilityId;
  const facility = resolvedFacilityId ? facilitiesMap.get(resolvedFacilityId) : undefined;

  return (
    <Modal
      open={Boolean(productionLineId)}
      onClose={onClose}
      title={line?.lineName || 'Production Line Details'}
      subtitle={line ? `${line.lineCode} · ${formatEnumLabel(line.processCapability)}` : undefined}
    >
      {loading && (
        <div
          className="space-y-4 py-1"
          aria-busy="true"
          aria-label="Loading production line details"
        >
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
          title="Could not load production line"
          message={error}
          endpoint={
            productionLineId ? `/api/party/production-lines/${productionLineId}` : undefined
          }
        />
      )}

      {!loading && !error && line && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--tt-border)] bg-[var(--tt-surface-warm)] px-4 py-3">
            <div className="min-w-0">
              <p className="text-xs font-medium text-[var(--tt-text-muted)]">Associated Facility</p>
              <p className="mt-0.5 text-sm font-semibold text-[var(--tt-text)]">
                {facility ? (
                  <>
                    {facility.facilityName}{' '}
                    <span className="font-mono text-xs font-normal text-[var(--tt-text-muted)]">
                      ({facility.facilityCode})
                    </span>
                  </>
                ) : resolvedFacilityId ? (
                  <span className="font-mono text-xs">{resolvedFacilityId}</span>
                ) : (
                  '—'
                )}
              </p>
            </div>
            <StatusIndicator status={line.status} />
          </div>

          <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-[var(--tt-text-muted)]">
                Production Line ID
              </dt>
              <dd className="mt-1 break-all font-mono text-xs text-[var(--tt-text-secondary)]">
                {line.id}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[var(--tt-text-muted)]">Line Code</dt>
              <dd className="mt-1 font-mono text-sm text-[var(--tt-text)]">{line.lineCode}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[var(--tt-text-muted)]">
                Process Capability
              </dt>
              <dd className="mt-1 text-sm text-[var(--tt-text)]">
                {formatEnumLabel(line.processCapability)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[var(--tt-text-muted)]">Created At</dt>
              <dd className="mt-1 text-sm text-[var(--tt-text-secondary)] tabular-nums">
                {formatDateTime(line.createdAt)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[var(--tt-text-muted)]">Last Updated</dt>
              <dd className="mt-1 text-sm text-[var(--tt-text-secondary)] tabular-nums">
                {formatDateTime(line.updatedAt)}
              </dd>
            </div>
          </dl>
        </div>
      )}
    </Modal>
  );
}
