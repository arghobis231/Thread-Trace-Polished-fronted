import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, GitBranch, RefreshCw } from 'lucide-react';
import { lotsApi } from '../api/lots';
import { organizationsApi } from '../api/organizations';
import { facilitiesApi } from '../api/facilities';
import { ApiError } from '../api/client';
import { PageHeader } from '../components/PageHeader';
import { StatusIndicator } from '../components/StatusIndicator';
import { ErrorBanner } from '../components/DataStates';
import { ConfidentialNotice } from '../components/ConfidentialNotice';
import { DEMO_DEFAULTS } from '../utils/demoDefaults';
import {
  formatDateTime,
  formatEnumLabel,
  formatInteger,
  formatNumber,
} from '../utils/formatters';
import type { Facility, Organization, ProductionLot } from '../types/api';

export function ProductionLotDetailPage() {
  const { lotId } = useParams<{ lotId: string }>();
  const [searchParams] = useSearchParams();
  const brandId = searchParams.get('brandId') || DEMO_DEFAULTS.brandId;

  const [lot, setLot] = useState<ProductionLot | null>(null);
  const [brandOrg, setBrandOrg] = useState<Organization | null>(null);
  const [supplierOrg, setSupplierOrg] = useState<Organization | null>(null);
  const [facility, setFacility] = useState<Facility | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ message: string; endpoint?: string } | null>(null);

  const loadLot = useCallback(
    async (signal?: AbortSignal) => {
      if (!lotId) {
        setLoading(false);
        setError({ message: 'No Production Lot ID specified.' });
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const fetchedLot = await lotsApi.getById(lotId, brandId, signal);
        setLot(fetchedLot);

        const [brandRes, supplierRes, facilityRes] = await Promise.allSettled([
          organizationsApi.getById(fetchedLot.brandId, signal),
          organizationsApi.getById(fetchedLot.supplierOrgId, signal),
          facilitiesApi.getById(fetchedLot.facilityId, signal),
        ]);

        setBrandOrg(brandRes.status === 'fulfilled' ? brandRes.value : null);
        setSupplierOrg(supplierRes.status === 'fulfilled' ? supplierRes.value : null);
        setFacility(facilityRes.status === 'fulfilled' ? facilityRes.value : null);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        const message = err instanceof Error ? err.message : 'Unable to load production lot.';
        const endpoint =
          err instanceof ApiError
            ? err.endpoint
            : `/api/lots/${lotId}?brandId=${brandId}`;
        setError({ message, endpoint });
      } finally {
        setLoading(false);
      }
    },
    [lotId, brandId]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadLot(controller.signal);
    return () => controller.abort();
  }, [loadLot]);

  const massRatio =
    lot && lot.initialMassKg && lot.initialMassKg > 0 && lot.remainingMassKg !== null
      ? Math.min(100, Math.max(0, (lot.remainingMassKg / lot.initialMassKg) * 100))
      : null;

  const pieceRatio =
    lot && lot.initialPieceCount && lot.initialPieceCount > 0 && lot.remainingPieceCount !== null
      ? Math.min(100, Math.max(0, (lot.remainingPieceCount / lot.initialPieceCount) * 100))
      : null;

  return (
    <div>
      <PageHeader
        title={lot ? `Lot ${lot.lotCode}` : 'Production Lot Details'}
        description={
          lot
            ? `${formatEnumLabel(lot.lotKind)} · ${lot.materialType} · ${formatEnumLabel(lot.allocationMethod)} Allocation`
            : 'Inspect registered production lot balance and supply-chain identifiers.'
        }
        breadcrumbs={[
          { label: 'Dashboard', to: '/' },
          {
            label: 'Production Lots',
            to: `/production-lots?brandId=${encodeURIComponent(brandId)}`,
          },
          { label: lot?.lotCode || 'Lot Details' },
        ]}
        actions={
          <>
            <Link
              to={`/production-lots?brandId=${encodeURIComponent(brandId)}`}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--tt-border-strong)] bg-[var(--tt-surface)] px-3.5 py-2 text-sm font-medium text-[var(--tt-text-secondary)] transition-colors hover:bg-[var(--tt-surface-elevated)] hover:text-[var(--tt-text)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
            >
              <ArrowLeft className="h-4 w-4 text-[var(--tt-text-muted)]" aria-hidden="true" />
              Back to Lots
            </Link>
            <Link
              to="/traceability"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--tt-border-strong)] bg-[var(--tt-surface)] px-3.5 py-2 text-sm font-medium text-[var(--tt-text-secondary)] transition-colors hover:bg-[var(--tt-surface-elevated)] hover:text-[var(--tt-text)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
            >
              <GitBranch className="h-4 w-4 text-[var(--tt-text-muted)]" aria-hidden="true" />
              Traceability
            </Link>
            <button
              type="button"
              onClick={() => loadLot()}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--tt-border-strong)] bg-[var(--tt-surface)] px-3.5 py-2 text-sm font-medium text-[var(--tt-text-secondary)] transition-colors hover:bg-[var(--tt-surface-elevated)] hover:text-[var(--tt-text)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
            >
              <RefreshCw className="h-4 w-4 text-[var(--tt-text-muted)]" aria-hidden="true" />
              Refresh
            </button>
          </>
        }
      />

      {loading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-32 animate-pulse rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)]"
              />
            ))}
          </div>
          <div className="h-64 animate-pulse rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)]" />
        </div>
      ) : error ? (
        <ErrorBanner
          title="Could not load production lot"
          message={error.message}
          endpoint={error.endpoint}
          onRetry={() => loadLot()}
        />
      ) : lot ? (
        <div className="space-y-6">
          {/* Top Summary & Balances */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] p-5 shadow-[var(--tt-shadow-card)]">
              <p className="text-xs font-medium text-[var(--tt-text-muted)]">Current Lot Status</p>
              <div className="mt-3 flex items-center justify-between gap-3">
                <StatusIndicator status={lot.status} />
                <span className="font-mono text-xs text-[var(--tt-text-muted)] tabular-nums">
                  Version {lot.version}
                </span>
              </div>
              <p className="mt-4 border-t border-[var(--tt-border)] pt-3 text-xs text-[var(--tt-text-muted)]">
                Allocation Method:{' '}
                <span className="font-medium text-[var(--tt-text)]">
                  {formatEnumLabel(lot.allocationMethod)}
                </span>
              </p>
            </div>

            <div className="rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] p-5 shadow-[var(--tt-shadow-card)]">
              <p className="text-xs font-medium text-[var(--tt-text-muted)]">Mass Balance (kg)</p>
              <div className="mt-2.5 flex items-baseline justify-between gap-2 tabular-nums">
                <span className="font-mono text-2xl font-semibold text-[var(--tt-text)]">
                  {formatNumber(lot.remainingMassKg)} kg
                </span>
                <span className="font-mono text-xs text-[var(--tt-text-muted)]">
                  of {formatNumber(lot.initialMassKg)} kg initial
                </span>
              </div>
              {massRatio !== null && (
                <div className="mt-3.5 h-2 w-full overflow-hidden rounded-sm bg-[var(--tt-surface-elevated)]">
                  <div
                    className="h-full rounded-sm bg-[var(--tt-accent)] transition-all"
                    style={{ width: `${massRatio}%` }}
                  />
                </div>
              )}
            </div>

            <div className="rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] p-5 shadow-[var(--tt-shadow-card)]">
              <p className="text-xs font-medium text-[var(--tt-text-muted)]">Piece Count Balance</p>
              <div className="mt-2.5 flex items-baseline justify-between gap-2 tabular-nums">
                <span className="font-mono text-2xl font-semibold text-[var(--tt-text)]">
                  {formatInteger(lot.remainingPieceCount)}
                </span>
                <span className="font-mono text-xs text-[var(--tt-text-muted)]">
                  of {formatInteger(lot.initialPieceCount)} initial pieces
                </span>
              </div>
              {pieceRatio !== null && (
                <div className="mt-3.5 h-2 w-full overflow-hidden rounded-sm bg-[var(--tt-surface-elevated)]">
                  <div
                    className="h-full rounded-sm bg-[var(--tt-copper)] transition-all"
                    style={{ width: `${pieceRatio}%` }}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Detailed Metadata */}
          <div className="rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] p-6 shadow-[var(--tt-shadow-card)]">
            <h2 className="text-base font-semibold text-[var(--tt-text)]">
              Lot &amp; Party Metadata
            </h2>
            <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-5 border-t border-[var(--tt-border)] pt-5 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <dt className="text-xs font-medium text-[var(--tt-text-muted)]">Lot ID</dt>
                <dd className="mt-1 break-all font-mono text-xs text-[var(--tt-text-secondary)]">
                  {lot.id}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[var(--tt-text-muted)]">Lot Code</dt>
                <dd className="mt-1 font-mono text-sm font-medium text-[var(--tt-text)]">
                  {lot.lotCode}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[var(--tt-text-muted)]">Lot Kind</dt>
                <dd className="mt-1 text-sm text-[var(--tt-text)]">
                  {formatEnumLabel(lot.lotKind)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[var(--tt-text-muted)]">Material Type</dt>
                <dd className="mt-1 text-sm text-[var(--tt-text)]">{lot.materialType}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[var(--tt-text-muted)]">
                  Product Style ID
                </dt>
                <dd className="mt-1 break-all font-mono text-xs text-[var(--tt-text-secondary)]">
                  {lot.productStyleId || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[var(--tt-text-muted)]">Record Version</dt>
                <dd className="mt-1 font-mono text-sm text-[var(--tt-text)] tabular-nums">
                  v{lot.version}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium text-[var(--tt-text-muted)]">
                  Brand Organization
                </dt>
                <dd className="mt-1 text-sm font-medium text-[var(--tt-text)]">
                  {brandOrg ? brandOrg.displayName : 'Brand Record'}
                </dd>
                <dd className="mt-0.5 break-all font-mono text-xs text-[var(--tt-text-muted)]">
                  {lot.brandId}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium text-[var(--tt-text-muted)]">
                  Supplier Organization
                </dt>
                <dd className="mt-1 text-sm font-medium text-[var(--tt-text)]">
                  {supplierOrg ? supplierOrg.displayName : 'Supplier Record'}
                </dd>
                <dd className="mt-0.5 break-all font-mono text-xs text-[var(--tt-text-muted)]">
                  {lot.supplierOrgId}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium text-[var(--tt-text-muted)]">Facility</dt>
                <dd className="mt-1 text-sm font-medium text-[var(--tt-text)]">
                  {facility ? facility.facilityName : 'Facility Record'}
                </dd>
                <dd className="mt-0.5 break-all font-mono text-xs text-[var(--tt-text-muted)]">
                  {lot.facilityId}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium text-[var(--tt-text-muted)]">Created At</dt>
                <dd className="mt-1 text-sm text-[var(--tt-text-secondary)] tabular-nums">
                  {formatDateTime(lot.createdAt)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[var(--tt-text-muted)]">Last Updated</dt>
                <dd className="mt-1 text-sm text-[var(--tt-text-secondary)] tabular-nums">
                  {formatDateTime(lot.updatedAt)}
                </dd>
              </div>
            </dl>

            <div className="mt-6">
              <ConfidentialNotice fields={['confidentialUnitPrice', 'confidentialCurrency']} />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
