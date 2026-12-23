import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Activity, Eye, Plus, RefreshCw, Search } from 'lucide-react';
import { organizationsApi } from '../api/organizations';
import { facilitiesApi } from '../api/facilities';
import { productionLinesApi } from '../api/productionLines';
import { ApiError } from '../api/client';
import { PageHeader } from '../components/PageHeader';
import { StatusIndicator } from '../components/StatusIndicator';
import { Pagination } from '../components/Pagination';
import { EmptyState, ErrorBanner, LoadingTableSkeleton } from '../components/DataStates';
import { useToast } from '../context/ToastContext';
import { ProductionLineFormModal } from '../features/production-lines/ProductionLineFormModal';
import { ProductionLineDetailModal } from '../features/production-lines/ProductionLineDetailModal';
import { COMMON_PARTY_STATUSES } from '../utils/demoDefaults';
import {
  formatDateTime,
  formatEnumLabel,
  formatInteger,
  formatShortId,
} from '../utils/formatters';
import type { CreateProductionLineRequest, Facility, ProductionLine } from '../types/api';

interface LineWithFacility extends ProductionLine {
  resolvedFacilityId: string;
}

const PAGE_SIZE = 10;

export function ProductionLinesPage() {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialFacilityFilter = searchParams.get('facilityId') || 'ALL';

  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [lines, setLines] = useState<LineWithFacility[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ message: string; endpoint?: string } | null>(null);

  const [facilityFilter, setFacilityFilter] = useState(initialFacilityFilter);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [detailLine, setDetailLine] = useState<{ id: string; facilityId: string } | null>(null);

  const facilitiesMap = useMemo(() => {
    const map = new Map<string, Facility>();
    facilities.forEach((f) => map.set(f.id, f));
    return map;
  }, [facilities]);

  const loadData = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);
      try {
        const orgs = await organizationsApi.list({}, signal);
        const facilityResults = await Promise.allSettled(
          orgs.map((org) => facilitiesApi.listByOrganization(org.id, {}, signal))
        );

        const discoveredFacilities: Facility[] = [];
        facilityResults.forEach((res) => {
          if (res.status === 'fulfilled') {
            discoveredFacilities.push(...res.value);
          }
        });
        setFacilities(discoveredFacilities);

        const statusParam = statusFilter || undefined;

        if (facilityFilter !== 'ALL') {
          const rows = await productionLinesApi.listByFacility(
            facilityFilter,
            { status: statusParam },
            signal
          );
          setLines(
            rows.map((row) => ({
              ...row,
              resolvedFacilityId: row.facilityId || facilityFilter,
            }))
          );
          setCurrentPage(1);
          return;
        }

        if (discoveredFacilities.length === 0) {
          setLines([]);
          setCurrentPage(1);
          return;
        }

        const lineResults = await Promise.allSettled(
          discoveredFacilities.map(async (fac) => {
            const facLines = await productionLinesApi.listByFacility(
              fac.id,
              { status: statusParam },
              signal
            );
            return facLines.map((row) => ({
              ...row,
              resolvedFacilityId: row.facilityId || fac.id,
            }));
          })
        );

        const merged: LineWithFacility[] = [];
        let firstFailure: unknown = null;
        lineResults.forEach((res) => {
          if (res.status === 'fulfilled') {
            merged.push(...res.value);
          } else if (!firstFailure) {
            firstFailure = res.reason;
          }
        });

        if (merged.length === 0 && firstFailure) {
          throw firstFailure;
        }

        setLines(merged);
        setCurrentPage(1);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        const message = err instanceof Error ? err.message : 'Unable to load production lines.';
        const endpoint =
          err instanceof ApiError
            ? err.endpoint
            : facilityFilter !== 'ALL'
              ? `/api/party/facilities/${facilityFilter}/production-lines`
              : '/api/party/facilities/{facilityId}/production-lines';
        setError({ message, endpoint });
      } finally {
        setLoading(false);
      }
    },
    [facilityFilter, statusFilter]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadData(controller.signal);
    return () => controller.abort();
  }, [loadData]);

  const handleFacilityFilterChange = (nextFacilityId: string) => {
    setFacilityFilter(nextFacilityId);
    if (nextFacilityId === 'ALL') {
      searchParams.delete('facilityId');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ facilityId: nextFacilityId }, { replace: true });
    }
  };

  const availableStatuses = useMemo(() => {
    const set = new Set<string>(COMMON_PARTY_STATUSES);
    lines.forEach((l) => {
      if (l.status) set.add(l.status);
    });
    return Array.from(set);
  }, [lines]);

  const filteredLines = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return lines;
    return lines.filter((line) => {
      const facName = facilitiesMap.get(line.resolvedFacilityId)?.facilityName || '';
      return (
        line.lineName.toLowerCase().includes(q) ||
        line.lineCode.toLowerCase().includes(q) ||
        line.processCapability.toLowerCase().includes(q) ||
        facName.toLowerCase().includes(q) ||
        line.id.toLowerCase().includes(q)
      );
    });
  }, [lines, searchQuery, facilitiesMap]);

  const paginatedLines = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredLines.slice(start, start + PAGE_SIZE);
  }, [filteredLines, currentPage]);

  const handleCreateLine = async (facilityId: string, payload: CreateProductionLineRequest) => {
    const created = await productionLinesApi.create(facilityId, payload);
    toast.success('Production line created', `${created.lineName} (${created.lineCode}) added.`);
    await loadData();
  };

  const handleResetFilters = () => {
    handleFacilityFilterChange('ALL');
    setStatusFilter('');
    setSearchQuery('');
    setCurrentPage(1);
  };

  return (
    <div>
      <PageHeader
        title="Production Lines"
        description="Manage facility production lines and their verified process capabilities."
        breadcrumbs={[{ label: 'Dashboard', to: '/' }, { label: 'Production Lines' }]}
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
              Add Production Line
            </button>
          </>
        }
      />

      {/* Filter Bar */}
      <div className="mb-5 rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] p-4 shadow-[var(--tt-shadow-card)]">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--tt-text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search line name, code, capability…"
              aria-label="Search production lines"
              className="block w-full rounded-lg border border-[var(--tt-input-border)] bg-[var(--tt-input-bg)] py-2 pl-9 pr-3 text-sm text-[var(--tt-text)] placeholder:text-[var(--tt-text-muted)] focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/20"
            />
          </div>

          <div className="md:col-span-4">
            <select
              value={facilityFilter}
              onChange={(e) => handleFacilityFilterChange(e.target.value)}
              aria-label="Filter by facility"
              className="block w-full rounded-lg border border-[var(--tt-input-border)] bg-[var(--tt-input-bg)] px-3 py-2 text-sm text-[var(--tt-text)] focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/20"
            >
              <option value="ALL">All Facilities ({facilities.length})</option>
              {facilities.map((fac) => (
                <option key={fac.id} value={fac.id}>
                  {fac.facilityName} ({fac.facilityCode})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="block w-full rounded-lg border border-[var(--tt-input-border)] bg-[var(--tt-input-bg)] px-3 py-2 text-sm text-[var(--tt-text)] focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/20"
            >
              <option value="">All Statuses</option>
              {availableStatuses.map((st) => (
                <option key={st} value={st}>
                  {formatEnumLabel(st)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center md:col-span-1 md:justify-end">
            <button
              type="button"
              onClick={handleResetFilters}
              className="w-full whitespace-nowrap rounded-lg border border-[var(--tt-border-strong)] bg-[var(--tt-surface)] px-3 py-2 text-xs font-medium text-[var(--tt-text-secondary)] transition-colors hover:bg-[var(--tt-surface-elevated)] hover:text-[var(--tt-text)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)] md:w-auto"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingTableSkeleton rows={6} columns={7} />
      ) : error ? (
        <ErrorBanner
          title="Could not load production lines"
          message={error.message}
          endpoint={error.endpoint}
          onRetry={() => loadData()}
        />
      ) : filteredLines.length === 0 ? (
        <EmptyState
          icon={Activity}
          title={lines.length === 0 ? 'No production lines found' : 'No matching production lines'}
          description={
            lines.length === 0
              ? 'No production lines are registered for the selected facility filter yet.'
              : 'No production lines match your current search or filter selection.'
          }
          action={
            lines.length === 0 ? (
              <button
                type="button"
                onClick={() => setFormOpen(true)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[var(--tt-accent)] px-4 py-2 text-sm font-semibold text-[var(--tt-accent-fg)] transition-colors hover:bg-[var(--tt-accent-hover)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add Production Line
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
              {formatInteger(filteredLines.length)} production line
              {filteredLines.length === 1 ? '' : 's'}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--tt-border)] bg-[var(--tt-surface-warm)] text-xs font-semibold text-[var(--tt-text-secondary)]">
                  <th className="px-4 py-3">Line Name</th>
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Facility</th>
                  <th className="px-4 py-3">Process Capability</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Updated</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--tt-border)]">
                {paginatedLines.map((line) => {
                  const fac = facilitiesMap.get(line.resolvedFacilityId);
                  return (
                    <tr
                      key={line.id}
                      className="transition-colors hover:bg-[var(--tt-surface-warm)]"
                    >
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() =>
                            setDetailLine({ id: line.id, facilityId: line.resolvedFacilityId })
                          }
                          className="rounded text-left font-medium text-[var(--tt-text)] transition-colors hover:text-[var(--tt-accent)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
                        >
                          {line.lineName}
                        </button>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-[var(--tt-text-secondary)]">
                        {line.lineCode}
                      </td>
                      <td className="px-4 py-3.5 text-[var(--tt-text-secondary)]">
                        {fac ? (
                          <div>
                            <p className="font-medium text-[var(--tt-text)]">{fac.facilityName}</p>
                            <p className="mt-0.5 font-mono text-[11px] text-[var(--tt-text-muted)]">
                              {fac.facilityCode}
                            </p>
                          </div>
                        ) : (
                          <span className="font-mono text-xs text-[var(--tt-text-muted)]">
                            {formatShortId(line.resolvedFacilityId)}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-[var(--tt-text-secondary)]">
                        {formatEnumLabel(line.processCapability)}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusIndicator status={line.status} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-[var(--tt-text-muted)] tabular-nums">
                        {formatDateTime(line.updatedAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setDetailLine({ id: line.id, facilityId: line.resolvedFacilityId })
                          }
                          className="inline-flex items-center gap-1 rounded-md border border-[var(--tt-border-strong)] bg-[var(--tt-surface)] px-2.5 py-1 text-xs font-medium text-[var(--tt-text-secondary)] transition-colors hover:bg-[var(--tt-surface-elevated)] hover:text-[var(--tt-text)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
                        >
                          <Eye
                            className="h-3.5 w-3.5 text-[var(--tt-text-muted)]"
                            aria-hidden="true"
                          />
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination
            currentPage={currentPage}
            totalItems={filteredLines.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </div>
      )}

      <ProductionLineFormModal
        open={formOpen}
        facilities={facilities}
        defaultFacilityId={facilityFilter}
        onClose={() => setFormOpen(false)}
        onSubmitCreate={handleCreateLine}
      />

      <ProductionLineDetailModal
        productionLineId={detailLine?.id ?? null}
        fallbackFacilityId={detailLine?.facilityId}
        facilitiesMap={facilitiesMap}
        onClose={() => setDetailLine(null)}
      />
    </div>
  );
}
