import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Boxes, Eye, Plus, RefreshCw, Search } from 'lucide-react';
import { organizationsApi } from '../api/organizations';
import { facilitiesApi } from '../api/facilities';
import { lotsApi } from '../api/lots';
import { ApiError } from '../api/client';
import { PageHeader } from '../components/PageHeader';
import { StatusIndicator } from '../components/StatusIndicator';
import { Pagination } from '../components/Pagination';
import { EmptyState, ErrorBanner, LoadingTableSkeleton } from '../components/DataStates';
import { useToast } from '../context/ToastContext';
import { ProductionLotFormModal } from '../features/lots/ProductionLotFormModal';
import { DEMO_DEFAULTS } from '../utils/demoDefaults';
import {
  formatDateTime,
  formatEnumLabel,
  formatInteger,
  formatNumber,
  isValidUuid,
} from '../utils/formatters';
import {
  LotKind,
  LotStatus,
  type CreateProductionLotRequest,
  type Facility,
  type Organization,
  type ProductionLot,
} from '../types/api';

const PAGE_SIZE = 10;

export function ProductionLotsPage() {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialBrand = searchParams.get('brandId') || DEMO_DEFAULTS.brandId;

  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [lots, setLots] = useState<ProductionLot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ message: string; endpoint?: string } | null>(null);

  const [brandId, setBrandId] = useState(initialBrand);
  const [customBrandInput, setCustomBrandInput] = useState(initialBrand);
  const [statusFilter, setStatusFilter] = useState('');
  const [kindFilter, setKindFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);

  const organizationsMap = useMemo(() => {
    const map = new Map<string, Organization>();
    organizations.forEach((o) => map.set(o.id, o));
    return map;
  }, [organizations]);

  const facilitiesMap = useMemo(() => {
    const map = new Map<string, Facility>();
    facilities.forEach((f) => map.set(f.id, f));
    return map;
  }, [facilities]);

  const loadData = useCallback(
    async (signal?: AbortSignal) => {
      if (!isValidUuid(brandId)) {
        setLoading(false);
        setError({
          message: 'Please select or enter a valid Brand UUID to query production lots.',
          endpoint: '/api/lots?brandId={brandId}',
        });
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const [orgs, lotRows] = await Promise.all([
          organizationsApi.list({}, signal),
          lotsApi.listByBrand(brandId.trim(), signal),
        ]);
        setOrganizations(orgs);
        setLots(lotRows);
        setCurrentPage(1);

        // Best-effort facility lookup for display names.
        const facResults = await Promise.allSettled(
          orgs.map((org) => facilitiesApi.listByOrganization(org.id, {}, signal))
        );
        const discoveredFacilities: Facility[] = [];
        facResults.forEach((res) => {
          if (res.status === 'fulfilled') discoveredFacilities.push(...res.value);
        });
        setFacilities(discoveredFacilities);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        const message = err instanceof Error ? err.message : 'Unable to load production lots.';
        const endpoint =
          err instanceof ApiError ? err.endpoint : `/api/lots?brandId=${brandId}`;
        setError({ message, endpoint });
      } finally {
        setLoading(false);
      }
    },
    [brandId]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadData(controller.signal);
    return () => controller.abort();
  }, [loadData]);

  const brandOrganizations = useMemo(() => {
    const brands = organizations.filter((o) => o.orgType.toUpperCase() === 'BRAND');
    return brands.length > 0 ? brands : organizations;
  }, [organizations]);

  const handleBrandChange = (nextBrandId: string) => {
    setBrandId(nextBrandId);
    setCustomBrandInput(nextBrandId);
    setSearchParams({ brandId: nextBrandId }, { replace: true });
  };

  const filteredLots = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return lots.filter((lot) => {
      if (statusFilter && lot.status !== statusFilter) return false;
      if (kindFilter && lot.lotKind !== kindFilter) return false;
      if (!q) return true;
      const supplierName = organizationsMap.get(lot.supplierOrgId)?.displayName || '';
      const facilityName = facilitiesMap.get(lot.facilityId)?.facilityName || '';
      return (
        lot.lotCode.toLowerCase().includes(q) ||
        lot.materialType.toLowerCase().includes(q) ||
        lot.id.toLowerCase().includes(q) ||
        supplierName.toLowerCase().includes(q) ||
        facilityName.toLowerCase().includes(q)
      );
    });
  }, [lots, statusFilter, kindFilter, searchQuery, organizationsMap, facilitiesMap]);

  const paginatedLots = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredLots.slice(start, start + PAGE_SIZE);
  }, [filteredLots, currentPage]);

  const handleCreateLot = async (payload: CreateProductionLotRequest) => {
    const created = await lotsApi.create(payload);
    toast.success('Production lot created', `Lot ${created.lotCode} registered.`);
    if (created.brandId && created.brandId !== brandId) {
      handleBrandChange(created.brandId);
    } else {
      await loadData();
    }
  };

  const handleResetFilters = () => {
    setStatusFilter('');
    setKindFilter('');
    setSearchQuery('');
    setCurrentPage(1);
  };

  return (
    <div>
      <PageHeader
        title="Production Lots"
        description="Inspect material, intermediate, and garment lots by brand, including mass and piece-count balances."
        breadcrumbs={[{ label: 'Dashboard', to: '/' }, { label: 'Production Lots' }]}
        actions={
          <>
            <button
              type="button"
              onClick={() => loadData()}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--tt-border-strong)] bg-[var(--tt-surface)] px-3.5 py-2 text-sm font-medium text-[var(--tt-text-secondary)] transition-colors hover:bg-[var(--tt-surface-elevated)] hover:text-[var(--tt-text)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
            >
              <RefreshCw className="h-4 w-4 text-[var(--tt-text-muted)]" aria-hidden="true" />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => setFormOpen(true)}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[var(--tt-accent)] px-4 py-2 text-sm font-semibold text-[var(--tt-accent-fg)] transition-colors hover:bg-[var(--tt-accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tt-ring)]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create Lot
            </button>
          </>
        }
      />

      {/* Filter Bar */}
      <div className="mb-5 rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] p-4 shadow-[var(--tt-shadow-card)]">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <label
              htmlFor="lot-brand-filter"
              className="mb-1.5 block text-xs font-medium text-[var(--tt-text-secondary)]"
            >
              Brand Scope
            </label>
            {brandOrganizations.length > 0 ? (
              <select
                id="lot-brand-filter"
                value={brandOrganizations.some((b) => b.id === brandId) ? brandId : '__custom__'}
                onChange={(e) => {
                  if (e.target.value !== '__custom__') {
                    handleBrandChange(e.target.value);
                  }
                }}
                className="block w-full rounded-lg border border-[var(--tt-input-border)] bg-[var(--tt-input-bg)] px-3 py-2 text-sm text-[var(--tt-text)] focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/20"
              >
                {brandOrganizations.map((org) => (
                  <option key={org.id} value={org.id}>
                    {org.displayName} ({org.orgCode})
                  </option>
                ))}
                {!brandOrganizations.some((b) => b.id === brandId) && (
                  <option value="__custom__">Custom Brand UUID ({brandId})</option>
                )}
              </select>
            ) : (
              <div className="flex gap-2">
                <input
                  id="lot-brand-filter"
                  type="text"
                  value={customBrandInput}
                  onChange={(e) => setCustomBrandInput(e.target.value)}
                  className="block w-full rounded-lg border border-[var(--tt-input-border)] bg-[var(--tt-input-bg)] px-3 py-2 font-mono text-xs text-[var(--tt-text)] focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/20"
                />
                <button
                  type="button"
                  onClick={() => handleBrandChange(customBrandInput.trim())}
                  className="whitespace-nowrap rounded-lg border border-[var(--tt-border-strong)] bg-[var(--tt-surface)] px-3 py-2 text-xs font-medium text-[var(--tt-text-secondary)] transition-colors hover:bg-[var(--tt-surface-elevated)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
                >
                  Apply
                </button>
              </div>
            )}
          </div>

          <div className="relative lg:col-span-3">
            <label
              htmlFor="lot-search"
              className="mb-1.5 block text-xs font-medium text-[var(--tt-text-secondary)]"
            >
              Search
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--tt-text-muted)]"
                aria-hidden="true"
              />
              <input
                id="lot-search"
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Lot code, material, facility…"
                className="block w-full rounded-lg border border-[var(--tt-input-border)] bg-[var(--tt-input-bg)] py-2 pl-9 pr-3 text-sm text-[var(--tt-text)] placeholder:text-[var(--tt-text-muted)] focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/20"
              />
            </div>
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="lot-kind-filter"
              className="mb-1.5 block text-xs font-medium text-[var(--tt-text-secondary)]"
            >
              Lot Kind
            </label>
            <select
              id="lot-kind-filter"
              value={kindFilter}
              onChange={(e) => {
                setKindFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="block w-full rounded-lg border border-[var(--tt-input-border)] bg-[var(--tt-input-bg)] px-3 py-2 text-sm text-[var(--tt-text)] focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/20"
            >
              <option value="">All Kinds</option>
              {Object.values(LotKind).map((kind) => (
                <option key={kind} value={kind}>
                  {formatEnumLabel(kind)}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="lot-status-filter"
              className="mb-1.5 block text-xs font-medium text-[var(--tt-text-secondary)]"
            >
              Status
            </label>
            <select
              id="lot-status-filter"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="block w-full rounded-lg border border-[var(--tt-input-border)] bg-[var(--tt-input-bg)] px-3 py-2 text-sm text-[var(--tt-text)] focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/20"
            >
              <option value="">All Statuses</option>
              {Object.values(LotStatus).map((st) => (
                <option key={st} value={st}>
                  {formatEnumLabel(st)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end lg:col-span-1 lg:justify-end">
            <button
              type="button"
              onClick={handleResetFilters}
              className="w-full whitespace-nowrap rounded-lg border border-[var(--tt-border-strong)] bg-[var(--tt-surface)] px-3 py-2 text-xs font-medium text-[var(--tt-text-secondary)] transition-colors hover:bg-[var(--tt-surface-elevated)] hover:text-[var(--tt-text)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)] lg:w-auto"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingTableSkeleton rows={6} columns={8} />
      ) : error ? (
        <ErrorBanner
          title="Could not load production lots"
          message={error.message}
          endpoint={error.endpoint}
          onRetry={() => loadData()}
        />
      ) : filteredLots.length === 0 ? (
        <EmptyState
          icon={Boxes}
          title={lots.length === 0 ? 'No production lots found' : 'No matching production lots'}
          description={
            lots.length === 0
              ? 'No production lots are recorded for the selected brand.'
              : 'No production lots match your current search or filter criteria.'
          }
          action={
            lots.length === 0 ? (
              <button
                type="button"
                onClick={() => setFormOpen(true)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[var(--tt-accent)] px-4 py-2 text-sm font-semibold text-[var(--tt-accent-fg)] transition-colors hover:bg-[var(--tt-accent-hover)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Create Lot
              </button>
            ) : (
              <button
                type="button"
                onClick={handleResetFilters}
                className="whitespace-nowrap rounded-lg border border-[var(--tt-border-strong)] bg-[var(--tt-surface)] px-4 py-2 text-sm font-medium text-[var(--tt-text-secondary)] transition-colors hover:bg-[var(--tt-surface-elevated)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
              >
                Clear Filters
              </button>
            )
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] shadow-[var(--tt-shadow-card)]">
          <div className="flex items-center justify-between border-b border-[var(--tt-border)] bg-[var(--tt-surface-warm)] px-4 py-2.5 text-xs text-[var(--tt-text-muted)]">
            <span className="tabular-nums">
              {formatInteger(filteredLots.length)} production lot
              {filteredLots.length === 1 ? '' : 's'}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--tt-border)] bg-[var(--tt-surface-warm)] text-xs font-semibold text-[var(--tt-text-secondary)]">
                  <th className="px-4 py-3">Lot Code</th>
                  <th className="px-4 py-3">Kind &amp; Material</th>
                  <th className="px-4 py-3">Allocation</th>
                  <th className="px-4 py-3 text-right">Mass (kg)</th>
                  <th className="px-4 py-3 text-right">Pieces</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Updated</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--tt-border)]">
                {paginatedLots.map((lot) => {
                  const massPct =
                    lot.initialMassKg && lot.initialMassKg > 0 && lot.remainingMassKg !== null
                      ? Math.min(100, Math.max(0, (lot.remainingMassKg / lot.initialMassKg) * 100))
                      : null;

                  return (
                    <tr
                      key={lot.id}
                      className="transition-colors hover:bg-[var(--tt-surface-warm)]"
                    >
                      <td className="px-4 py-3.5">
                        <Link
                          to={`/production-lots/${encodeURIComponent(lot.id)}?brandId=${encodeURIComponent(lot.brandId)}`}
                          className="rounded font-mono text-xs font-semibold text-[var(--tt-accent)] transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
                        >
                          {lot.lotCode}
                        </Link>
                        <p className="mt-0.5 text-xs text-[var(--tt-text-muted)]">
                          {facilitiesMap.get(lot.facilityId)?.facilityName ||
                            organizationsMap.get(lot.supplierOrgId)?.displayName ||
                            'Verified facility'}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-[var(--tt-text)]">{lot.materialType}</p>
                        <p className="mt-0.5 text-xs text-[var(--tt-text-muted)]">
                          {formatEnumLabel(lot.lotKind)}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs font-medium text-[var(--tt-text-secondary)]">
                        {formatEnumLabel(lot.allocationMethod)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right font-mono text-xs text-[var(--tt-text-secondary)] tabular-nums">
                        {lot.initialMassKg !== null && lot.initialMassKg !== undefined ? (
                          <div className="inline-flex flex-col items-end gap-1">
                            <span>
                              <span className="font-semibold text-[var(--tt-text)]">
                                {formatNumber(lot.remainingMassKg)}
                              </span>
                              <span className="text-[var(--tt-text-muted)]">
                                {' '}
                                / {formatNumber(lot.initialMassKg)}
                              </span>
                            </span>
                            {massPct !== null && (
                              <div className="h-1 w-20 overflow-hidden rounded-xs bg-[var(--tt-surface-elevated)]">
                                <div
                                  className="h-full bg-[var(--tt-accent)]"
                                  style={{ width: `${massPct}%` }}
                                />
                              </div>
                            )}
                          </div>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right font-mono text-xs text-[var(--tt-text-secondary)] tabular-nums">
                        {lot.initialPieceCount !== null && lot.initialPieceCount !== undefined ? (
                          <span>
                            <span className="font-semibold text-[var(--tt-text)]">
                              {formatInteger(lot.remainingPieceCount)}
                            </span>
                            <span className="text-[var(--tt-text-muted)]">
                              {' '}
                              / {formatInteger(lot.initialPieceCount)}
                            </span>
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusIndicator status={lot.status} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-[var(--tt-text-muted)] tabular-nums">
                        {formatDateTime(lot.updatedAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        <Link
                          to={`/production-lots/${encodeURIComponent(lot.id)}?brandId=${encodeURIComponent(lot.brandId)}`}
                          className="inline-flex items-center gap-1 rounded-md border border-[var(--tt-border-strong)] bg-[var(--tt-surface)] px-2.5 py-1 text-xs font-medium text-[var(--tt-text-secondary)] transition-colors hover:bg-[var(--tt-surface-elevated)] hover:text-[var(--tt-text)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
                        >
                          <Eye
                            className="h-3.5 w-3.5 text-[var(--tt-text-muted)]"
                            aria-hidden="true"
                          />
                          Details
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination
            currentPage={currentPage}
            totalItems={filteredLots.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </div>
      )}

      <ProductionLotFormModal
        open={formOpen}
        organizations={organizations}
        facilities={facilities}
        activeBrandId={brandId}
        onClose={() => setFormOpen(false)}
        onSubmitCreate={handleCreateLot}
      />
    </div>
  );
}
