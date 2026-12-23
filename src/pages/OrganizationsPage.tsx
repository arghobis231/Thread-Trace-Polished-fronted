import { useCallback, useEffect, useMemo, useState } from 'react';
import { Building2, Eye, Pencil, Plus, RefreshCw, Search } from 'lucide-react';
import { organizationsApi } from '../api/organizations';
import { ApiError } from '../api/client';
import { PageHeader } from '../components/PageHeader';
import { StatusIndicator } from '../components/StatusIndicator';
import { Pagination } from '../components/Pagination';
import { EmptyState, ErrorBanner, LoadingTableSkeleton } from '../components/DataStates';
import { useToast } from '../context/ToastContext';
import { OrganizationFormModal } from '../features/organizations/OrganizationFormModal';
import { OrganizationDetailModal } from '../features/organizations/OrganizationDetailModal';
import { COMMON_ORG_TYPES, COMMON_PARTY_STATUSES } from '../utils/demoDefaults';
import { formatDateTime, formatEnumLabel, formatInteger } from '../utils/formatters';
import type {
  CreateOrganizationRequest,
  Organization,
  UpdateOrganizationRequest,
} from '../types/api';

const PAGE_SIZE = 10;

export function OrganizationsPage() {
  const toast = useToast();
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ message: string; endpoint?: string } | null>(null);

  const [orgTypeFilter, setOrgTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [editingOrg, setEditingOrg] = useState<Organization | null>(null);
  const [detailOrgId, setDetailOrgId] = useState<string | null>(null);

  const fetchOrganizations = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);
      try {
        const data = await organizationsApi.list(
          {
            orgType: orgTypeFilter || undefined,
            status: statusFilter || undefined,
          },
          signal
        );
        setOrganizations(data);
        setCurrentPage(1);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        const message = err instanceof Error ? err.message : 'Unable to fetch organizations.';
        const endpoint = err instanceof ApiError ? err.endpoint : '/api/party/organizations';
        setError({ message, endpoint });
      } finally {
        setLoading(false);
      }
    },
    [orgTypeFilter, statusFilter]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchOrganizations(controller.signal);
    return () => controller.abort();
  }, [fetchOrganizations]);

  const availableOrgTypes = useMemo(() => {
    const set = new Set<string>(COMMON_ORG_TYPES);
    organizations.forEach((org) => {
      if (org.orgType) set.add(org.orgType);
    });
    return Array.from(set);
  }, [organizations]);

  const availableStatuses = useMemo(() => {
    const set = new Set<string>(COMMON_PARTY_STATUSES);
    organizations.forEach((org) => {
      if (org.status) set.add(org.status);
    });
    return Array.from(set);
  }, [organizations]);

  const filteredOrganizations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return organizations;
    return organizations.filter(
      (org) =>
        org.displayName.toLowerCase().includes(q) ||
        org.legalName.toLowerCase().includes(q) ||
        org.orgCode.toLowerCase().includes(q) ||
        (org.publicRegionLabel || '').toLowerCase().includes(q) ||
        org.id.toLowerCase().includes(q)
    );
  }, [organizations, searchQuery]);

  const paginatedOrganizations = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredOrganizations.slice(start, start + PAGE_SIZE);
  }, [filteredOrganizations, currentPage]);

  const handleOpenCreate = () => {
    setFormMode('create');
    setEditingOrg(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (org: Organization) => {
    setFormMode('edit');
    setEditingOrg(org);
    setFormOpen(true);
  };

  const handleCreate = async (payload: CreateOrganizationRequest) => {
    const created = await organizationsApi.create(payload);
    toast.success('Organization created', `${created.displayName} (${created.orgCode}) added.`);
    await fetchOrganizations();
  };

  const handleUpdate = async (organizationId: string, payload: UpdateOrganizationRequest) => {
    const updated = await organizationsApi.update(organizationId, payload);
    toast.success('Organization updated', `${updated.displayName} changes saved.`);
    await fetchOrganizations();
  };

  const handleResetFilters = () => {
    setOrgTypeFilter('');
    setStatusFilter('');
    setSearchQuery('');
    setCurrentPage(1);
  };

  return (
    <div>
      <PageHeader
        title="Organizations"
        description="Manage supply-chain parties including brands, suppliers, mills, and manufacturers."
        breadcrumbs={[{ label: 'Dashboard', to: '/' }, { label: 'Organizations' }]}
        actions={
          <>
            <button
              type="button"
              onClick={() => fetchOrganizations()}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--tt-border-strong)] bg-[var(--tt-surface)] px-3.5 py-2 text-sm font-medium text-[var(--tt-text-secondary)] transition-colors hover:bg-[var(--tt-surface-elevated)] hover:text-[var(--tt-text)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
            >
              <RefreshCw className="h-4 w-4 text-[var(--tt-text-muted)]" aria-hidden="true" />
              Refresh
            </button>
            <button
              type="button"
              onClick={handleOpenCreate}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[var(--tt-accent)] px-4 py-2 text-sm font-semibold text-[var(--tt-accent-fg)] transition-colors hover:bg-[var(--tt-accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tt-ring)]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Organization
            </button>
          </>
        }
      />

      {/* Filter Bar */}
      <div className="mb-5 rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] p-4 shadow-[var(--tt-shadow-card)]">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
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
              placeholder="Search by name, code, region, or UUID…"
              aria-label="Search organizations"
              className="block w-full rounded-lg border border-[var(--tt-input-border)] bg-[var(--tt-input-bg)] py-2 pl-9 pr-3 text-sm text-[var(--tt-text)] placeholder:text-[var(--tt-text-muted)] focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/20"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={orgTypeFilter}
              onChange={(e) => setOrgTypeFilter(e.target.value)}
              aria-label="Filter by organization type"
              className="block w-full rounded-lg border border-[var(--tt-input-border)] bg-[var(--tt-input-bg)] px-3 py-2 text-sm text-[var(--tt-text)] focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/20"
            >
              <option value="">All Organization Types</option>
              {availableOrgTypes.map((type) => (
                <option key={type} value={type}>
                  {formatEnumLabel(type)}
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
              {availableStatuses.map((status) => (
                <option key={status} value={status}>
                  {formatEnumLabel(status)}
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

      {/* Data State Rendering */}
      {loading ? (
        <LoadingTableSkeleton rows={6} columns={7} />
      ) : error ? (
        <ErrorBanner
          title="Could not load organizations"
          message={error.message}
          endpoint={error.endpoint}
          onRetry={() => fetchOrganizations()}
        />
      ) : filteredOrganizations.length === 0 ? (
        <EmptyState
          icon={Building2}
          title={
            organizations.length === 0 ? 'No organizations registered yet' : 'No matching organizations'
          }
          description={
            organizations.length === 0
              ? 'Register your first brand or supplier organization to begin tracking supply-chain entities.'
              : 'No organizations match your current search or filter selection.'
          }
          action={
            organizations.length === 0 ? (
              <button
                type="button"
                onClick={handleOpenCreate}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[var(--tt-accent)] px-4 py-2 text-sm font-semibold text-[var(--tt-accent-fg)] transition-colors hover:bg-[var(--tt-accent-hover)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add Organization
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
              {formatInteger(filteredOrganizations.length)} organization
              {filteredOrganizations.length === 1 ? '' : 's'}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--tt-border)] bg-[var(--tt-surface-warm)] text-xs font-semibold text-[var(--tt-text-secondary)]">
                  <th className="px-4 py-3">Organization</th>
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Country / Region</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Updated</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--tt-border)]">
                {paginatedOrganizations.map((org) => (
                  <tr
                    key={org.id}
                    className="transition-colors hover:bg-[var(--tt-surface-warm)]"
                  >
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => setDetailOrgId(org.id)}
                        className="rounded text-left font-medium text-[var(--tt-text)] transition-colors hover:text-[var(--tt-accent)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
                      >
                        {org.displayName}
                      </button>
                      <p className="mt-0.5 text-xs text-[var(--tt-text-muted)]">{org.legalName}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-[var(--tt-text-secondary)]">
                      {org.orgCode}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-[var(--tt-text-secondary)]">
                      {formatEnumLabel(org.orgType)}
                    </td>
                    <td className="px-4 py-3.5 text-[var(--tt-text-secondary)]">
                      <span className="font-mono text-xs font-medium text-[var(--tt-text)]">
                        {org.countryCode}
                      </span>
                      <span className="mx-1.5 text-[var(--tt-border-strong)]" aria-hidden="true">
                        ·
                      </span>
                      <span>{org.publicRegionLabel || '—'}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusIndicator status={org.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-[var(--tt-text-muted)] tabular-nums">
                      {formatDateTime(org.updatedAt)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setDetailOrgId(org.id)}
                          className="inline-flex items-center gap-1 rounded-md border border-[var(--tt-border-strong)] bg-[var(--tt-surface)] px-2.5 py-1 text-xs font-medium text-[var(--tt-text-secondary)] transition-colors hover:bg-[var(--tt-surface-elevated)] hover:text-[var(--tt-text)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
                        >
                          <Eye className="h-3.5 w-3.5 text-[var(--tt-text-muted)]" aria-hidden="true" />
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(org)}
                          className="inline-flex items-center gap-1 rounded-md border border-[var(--tt-border-strong)] bg-[var(--tt-surface)] px-2.5 py-1 text-xs font-medium text-[var(--tt-text-secondary)] transition-colors hover:bg-[var(--tt-surface-elevated)] hover:text-[var(--tt-text)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
                        >
                          <Pencil
                            className="h-3.5 w-3.5 text-[var(--tt-text-muted)]"
                            aria-hidden="true"
                          />
                          Edit
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            currentPage={currentPage}
            totalItems={filteredOrganizations.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </div>
      )}

      <OrganizationFormModal
        open={formOpen}
        mode={formMode}
        organization={editingOrg}
        onClose={() => setFormOpen(false)}
        onSubmitCreate={handleCreate}
        onSubmitEdit={handleUpdate}
      />

      <OrganizationDetailModal
        organizationId={detailOrgId}
        onClose={() => setDetailOrgId(null)}
        onEdit={handleOpenEdit}
      />
    </div>
  );
}
