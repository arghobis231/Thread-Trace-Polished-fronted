import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Eye, Factory, Plus, RefreshCw, Search } from 'lucide-react';
import { organizationsApi } from '../api/organizations';
import { facilitiesApi } from '../api/facilities';
import { ApiError } from '../api/client';
import { PageHeader } from '../components/PageHeader';
import { StatusIndicator } from '../components/StatusIndicator';
import { Pagination } from '../components/Pagination';
import { EmptyState, ErrorBanner, LoadingTableSkeleton } from '../components/DataStates';
import { useToast } from '../context/ToastContext';
import { FacilityFormModal } from '../features/facilities/FacilityFormModal';
import { FacilityDetailModal } from '../features/facilities/FacilityDetailModal';
import { COMMON_PARTY_STATUSES } from '../utils/demoDefaults';
import {
  formatDateTime,
  formatEnumLabel,
  formatInteger,
  formatShortId,
} from '../utils/formatters';
import type { CreateFacilityRequest, Facility, Organization } from '../types/api';

const PAGE_SIZE = 10;

export function FacilitiesPage() {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialOrgFilter = searchParams.get('organizationId') || 'ALL';

  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ message: string; endpoint?: string } | null>(null);

  const [organizationFilter, setOrganizationFilter] = useState(initialOrgFilter);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [detailFacilityId, setDetailFacilityId] = useState<string | null>(null);

  const organizationsMap = useMemo(() => {
    const map = new Map<string, Organization>();
    organizations.forEach((o) => map.set(o.id, o));
    return map;
  }, [organizations]);

  const loadData = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);

      try {
        const orgs = await organizationsApi.list({}, signal);
        setOrganizations(orgs);

        const statusParam = statusFilter || undefined;

        if (organizationFilter !== 'ALL') {
          const rows = await facilitiesApi.listByOrganization(
            organizationFilter,
            { status: statusParam },
            signal
          );
          setFacilities(rows);
          setCurrentPage(1);
          return;
        }

        if (orgs.length === 0) {
          setFacilities([]);
          setCurrentPage(1);
          return;
        }

        const results = await Promise.allSettled(
          orgs.map((org) => facilitiesApi.listByOrganization(org.id, { status: statusParam }, signal))
        );

        const merged: Facility[] = [];
        let firstFailure: unknown = null;

        results.forEach((res) => {
          if (res.status === 'fulfilled') {
            merged.push(...res.value);
          } else if (!firstFailure) {
            firstFailure = res.reason;
          }
        });

        if (merged.length === 0 && firstFailure) {
          throw firstFailure;
        }

        setFacilities(merged);
        setCurrentPage(1);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        const message = err instanceof Error ? err.message : 'Unable to load facilities.';
        const endpoint =
          err instanceof ApiError
            ? err.endpoint
            : organizationFilter !== 'ALL'
              ? `/api/party/organizations/${organizationFilter}/facilities`
              : '/api/party/organizations/{organizationId}/facilities';
        setError({ message, endpoint });
      } finally {
        setLoading(false);
      }
    },
    [organizationFilter, statusFilter]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadData(controller.signal);
    return () => controller.abort();
  }, [loadData]);

  const handleOrgFilterChange = (nextOrgId: string) => {
    setOrganizationFilter(nextOrgId);
    if (nextOrgId === 'ALL') {
      searchParams.delete('organizationId');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ organizationId: nextOrgId }, { replace: true });
    }
  };

  const availableStatuses = useMemo(() => {
    const set = new Set<string>(COMMON_PARTY_STATUSES);
    facilities.forEach((f) => {
      if (f.status) set.add(f.status);
    });
    return Array.from(set);
  }, [facilities]);

  const filteredFacilities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return facilities;
    return facilities.filter((f) => {
      const orgName = organizationsMap.get(f.organizationId)?.displayName || '';
      return (
        f.facilityName.toLowerCase().includes(q) ||
        f.facilityCode.toLowerCase().includes(q) ||
        f.facilityType.toLowerCase().includes(q) ||
        (f.publicRegionLabel || '').toLowerCase().includes(q) ||
        orgName.toLowerCase().includes(q) ||
        f.id.toLowerCase().includes(q)
      );
    });
  }, [facilities, searchQuery, organizationsMap]);

  const paginatedFacilities = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredFacilities.slice(start, start + PAGE_SIZE);
  }, [filteredFacilities, currentPage]);

  const handleCreateFacility = async (organizationId: string, payload: CreateFacilityRequest) => {
    const created = await facilitiesApi.create(organizationId, payload);
    toast.success('Facility created', `${created.facilityName} (${created.facilityCode}) added.`);
    await loadData();
  };

  const handleResetFilters = () => {
    handleOrgFilterChange('ALL');
    setStatusFilter('');
    setSearchQuery('');
    setCurrentPage(1);
  };

  return (
    <div>
      <PageHeader
        title="Facilities"
        description="Inspect manufacturing, spinning, dyeing, and finishing facilities linked to supply-chain organizations."
        breadcrumbs={[{ label: 'Dashboard', to: '/' }, { label: 'Facilities' }]}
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
              Add Facility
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
              placeholder="Search facility name, code, type, region…"
              aria-label="Search facilities"
              className="block w-full rounded-lg border border-[var(--tt-input-border)] bg-[var(--tt-input-bg)] py-2 pl-9 pr-3 text-sm text-[var(--tt-text)] placeholder:text-[var(--tt-text-muted)] focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/20"
            />
          </div>

          <div className="md:col-span-4">
            <select
              value={organizationFilter}
              onChange={(e) => handleOrgFilterChange(e.target.value)}
              aria-label="Filter by organization"
              className="block w-full rounded-lg border border-[var(--tt-input-border)] bg-[var(--tt-input-bg)] px-3 py-2 text-sm text-[var(--tt-text)] focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/20"
            >
              <option value="ALL">All Organizations ({organizations.length})</option>
              {organizations.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.displayName} ({org.orgCode})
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
        <LoadingTableSkeleton rows={6} columns={8} />
      ) : error ? (
        <ErrorBanner
          title="Could not load facilities"
          message={error.message}
          endpoint={error.endpoint}
          onRetry={() => loadData()}
        />
      ) : filteredFacilities.length === 0 ? (
        <EmptyState
          icon={Factory}
          title={facilities.length === 0 ? 'No facilities found' : 'No matching facilities'}
          description={
            facilities.length === 0
              ? 'No facilities are registered for the selected organization filter yet.'
              : 'No facilities match your current search or filter criteria.'
          }
          action={
            facilities.length === 0 ? (
              <button
                type="button"
                onClick={() => setFormOpen(true)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[var(--tt-accent)] px-4 py-2 text-sm font-semibold text-[var(--tt-accent-fg)] transition-colors hover:bg-[var(--tt-accent-hover)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add Facility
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
              {formatInteger(filteredFacilities.length)} facilit
              {filteredFacilities.length === 1 ? 'y' : 'ies'}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--tt-border)] bg-[var(--tt-surface-warm)] text-xs font-semibold text-[var(--tt-text-secondary)]">
                  <th className="px-4 py-3">Facility</th>
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Organization</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Country / Region</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Updated</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--tt-border)]">
                {paginatedFacilities.map((facility) => {
                  const org = organizationsMap.get(facility.organizationId);
                  return (
                    <tr
                      key={facility.id}
                      className="transition-colors hover:bg-[var(--tt-surface-warm)]"
                    >
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() => setDetailFacilityId(facility.id)}
                          className="rounded text-left font-medium text-[var(--tt-text)] transition-colors hover:text-[var(--tt-accent)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
                        >
                          {facility.facilityName}
                        </button>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-[var(--tt-text-secondary)]">
                        {facility.facilityCode}
                      </td>
                      <td className="px-4 py-3.5 text-[var(--tt-text-secondary)]">
                        {org ? (
                          <div>
                            <p className="font-medium text-[var(--tt-text)]">{org.displayName}</p>
                            <p className="mt-0.5 font-mono text-[11px] text-[var(--tt-text-muted)]">
                              {org.orgCode}
                            </p>
                          </div>
                        ) : (
                          <span className="font-mono text-xs text-[var(--tt-text-muted)]">
                            {formatShortId(facility.organizationId)}
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-[var(--tt-text-secondary)]">
                        {formatEnumLabel(facility.facilityType)}
                      </td>
                      <td className="px-4 py-3.5 text-[var(--tt-text-secondary)]">
                        <span className="font-mono text-xs font-medium text-[var(--tt-text)]">
                          {facility.countryCode}
                        </span>
                        <span className="mx-1.5 text-[var(--tt-border-strong)]" aria-hidden="true">
                          ·
                        </span>
                        <span>{facility.publicRegionLabel || '—'}</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusIndicator status={facility.status} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-[var(--tt-text-muted)] tabular-nums">
                        {formatDateTime(facility.updatedAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setDetailFacilityId(facility.id)}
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
            totalItems={filteredFacilities.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </div>
      )}

      <FacilityFormModal
        open={formOpen}
        organizations={organizations}
        defaultOrganizationId={organizationFilter}
        onClose={() => setFormOpen(false)}
        onSubmitCreate={handleCreateFacility}
      />

      <FacilityDetailModal
        facilityId={detailFacilityId}
        organizationsMap={organizationsMap}
        onClose={() => setDetailFacilityId(null)}
      />
    </div>
  );
}
