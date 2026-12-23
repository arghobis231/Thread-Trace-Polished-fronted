import { useCallback, useEffect, useMemo, useState } from 'react';
import { Eye, Handshake, Plus, RefreshCw, Search } from 'lucide-react';
import { organizationsApi } from '../api/organizations';
import { supplierRelationshipsApi } from '../api/supplierRelationships';
import { ApiError } from '../api/client';
import { PageHeader } from '../components/PageHeader';
import { StatusIndicator } from '../components/StatusIndicator';
import { Pagination } from '../components/Pagination';
import { EmptyState, ErrorBanner, LoadingTableSkeleton } from '../components/DataStates';
import { useToast } from '../context/ToastContext';
import { SupplierRelationshipFormModal } from '../features/supplier-relationships/SupplierRelationshipFormModal';
import { SupplierRelationshipDetailModal } from '../features/supplier-relationships/SupplierRelationshipDetailModal';
import { COMMON_PARTY_STATUSES } from '../utils/demoDefaults';
import {
  formatDateTime,
  formatEnumLabel,
  formatInteger,
  formatShortId,
} from '../utils/formatters';
import type {
  BrandSupplierLink,
  CreateBrandSupplierLinkRequest,
  Organization,
} from '../types/api';

const PAGE_SIZE = 10;

export function SupplierRelationshipsPage() {
  const toast = useToast();
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [links, setLinks] = useState<BrandSupplierLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ message: string; endpoint?: string } | null>(null);

  const [brandFilter, setBrandFilter] = useState('');
  const [supplierFilter, setSupplierFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [detailLinkId, setDetailLinkId] = useState<string | null>(null);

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
        const [orgs, linkRows] = await Promise.all([
          organizationsApi.list({}, signal),
          supplierRelationshipsApi.list(
            {
              brandId: brandFilter || undefined,
              supplierOrgId: supplierFilter || undefined,
              relationshipStatus: statusFilter || undefined,
            },
            signal
          ),
        ]);
        setOrganizations(orgs);
        setLinks(linkRows);
        setCurrentPage(1);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        const message =
          err instanceof Error ? err.message : 'Unable to load supplier relationships.';
        const endpoint = err instanceof ApiError ? err.endpoint : '/api/party/brand-supplier-links';
        setError({ message, endpoint });
      } finally {
        setLoading(false);
      }
    },
    [brandFilter, supplierFilter, statusFilter]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadData(controller.signal);
    return () => controller.abort();
  }, [loadData]);

  const brandOptions = useMemo(() => {
    const brands = organizations.filter((o) => o.orgType.toUpperCase() === 'BRAND');
    return brands.length > 0 ? brands : organizations;
  }, [organizations]);

  const supplierOptions = useMemo(() => {
    const suppliers = organizations.filter((o) => o.orgType.toUpperCase() !== 'BRAND');
    return suppliers.length > 0 ? suppliers : organizations;
  }, [organizations]);

  const availableStatuses = useMemo(() => {
    const set = new Set<string>(COMMON_PARTY_STATUSES);
    links.forEach((l) => {
      if (l.relationshipStatus) set.add(l.relationshipStatus);
    });
    return Array.from(set);
  }, [links]);

  const filteredLinks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return links;
    return links.filter((link) => {
      const brandName = organizationsMap.get(link.brandId)?.displayName || '';
      const supplierName = organizationsMap.get(link.supplierOrgId)?.displayName || '';
      return (
        brandName.toLowerCase().includes(q) ||
        supplierName.toLowerCase().includes(q) ||
        link.brandId.toLowerCase().includes(q) ||
        link.supplierOrgId.toLowerCase().includes(q) ||
        String(link.tierLevel).includes(q) ||
        link.id.toLowerCase().includes(q)
      );
    });
  }, [links, searchQuery, organizationsMap]);

  const paginatedLinks = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredLinks.slice(start, start + PAGE_SIZE);
  }, [filteredLinks, currentPage]);

  const handleCreate = async (payload: CreateBrandSupplierLinkRequest) => {
    await supplierRelationshipsApi.create(payload);
    toast.success('Relationship created', 'Brand-supplier link registered.');
    await loadData();
  };

  const handleResetFilters = () => {
    setBrandFilter('');
    setSupplierFilter('');
    setStatusFilter('');
    setSearchQuery('');
    setCurrentPage(1);
  };

  return (
    <div>
      <PageHeader
        title="Supplier Relationships"
        description="Track verified brand-to-supplier supply-chain tier links without exposing commercial pricing."
        breadcrumbs={[{ label: 'Dashboard', to: '/' }, { label: 'Supplier Relationships' }]}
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
              Add Relationship
            </button>
          </>
        }
      />

      {/* Filter Bar */}
      <div className="mb-5 rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] p-4 shadow-[var(--tt-shadow-card)]">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-3">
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
              placeholder="Search brand, supplier, tier…"
              aria-label="Search relationships"
              className="block w-full rounded-lg border border-[var(--tt-input-border)] bg-[var(--tt-input-bg)] py-2 pl-9 pr-3 text-sm text-[var(--tt-text)] placeholder:text-[var(--tt-text-muted)] focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/20"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              aria-label="Filter by brand"
              className="block w-full rounded-lg border border-[var(--tt-input-border)] bg-[var(--tt-input-bg)] px-3 py-2 text-sm text-[var(--tt-text)] focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/20"
            >
              <option value="">All Brands</option>
              {brandOptions.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.displayName} ({org.orgCode})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={supplierFilter}
              onChange={(e) => setSupplierFilter(e.target.value)}
              aria-label="Filter by supplier"
              className="block w-full rounded-lg border border-[var(--tt-input-border)] bg-[var(--tt-input-bg)] px-3 py-2 text-sm text-[var(--tt-text)] focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/20"
            >
              <option value="">All Suppliers</option>
              {supplierOptions.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.displayName} ({org.orgCode})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by relationship status"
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
        <LoadingTableSkeleton rows={5} columns={6} />
      ) : error ? (
        <ErrorBanner
          title="Could not load supplier relationships"
          message={error.message}
          endpoint={error.endpoint}
          onRetry={() => loadData()}
        />
      ) : filteredLinks.length === 0 ? (
        <EmptyState
          icon={Handshake}
          title={
            links.length === 0 ? 'No supplier relationships yet' : 'No matching relationships'
          }
          description={
            links.length === 0
              ? 'Create a link between a brand organization and a supplier to document supply-chain tiers.'
              : 'No relationships match your active filters.'
          }
          action={
            links.length === 0 ? (
              <button
                type="button"
                onClick={() => setFormOpen(true)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[var(--tt-accent)] px-4 py-2 text-sm font-semibold text-[var(--tt-accent-fg)] transition-colors hover:bg-[var(--tt-accent-hover)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add Relationship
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
              {formatInteger(filteredLinks.length)} supplier relationship
              {filteredLinks.length === 1 ? '' : 's'}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--tt-border)] bg-[var(--tt-surface-warm)] text-xs font-semibold text-[var(--tt-text-secondary)]">
                  <th className="px-4 py-3">Brand</th>
                  <th className="px-4 py-3">Supplier</th>
                  <th className="px-4 py-3">Tier</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Updated</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--tt-border)]">
                {paginatedLinks.map((link) => {
                  const brand = organizationsMap.get(link.brandId);
                  const supplier = organizationsMap.get(link.supplierOrgId);
                  return (
                    <tr
                      key={link.id}
                      className="transition-colors hover:bg-[var(--tt-surface-warm)]"
                    >
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-[var(--tt-text)]">
                          {brand ? brand.displayName : formatShortId(link.brandId)}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-[var(--tt-text-muted)]">
                          {brand ? brand.orgCode : link.brandId}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-[var(--tt-text)]">
                          {supplier ? supplier.displayName : formatShortId(link.supplierOrgId)}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-[var(--tt-text-muted)]">
                          {supplier ? supplier.orgCode : link.supplierOrgId}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-sm font-medium text-[var(--tt-copper-text)] tabular-nums">
                        Tier {link.tierLevel}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusIndicator status={link.relationshipStatus} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-[var(--tt-text-muted)] tabular-nums">
                        {formatDateTime(link.updatedAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setDetailLinkId(link.id)}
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
            totalItems={filteredLinks.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </div>
      )}

      <SupplierRelationshipFormModal
        open={formOpen}
        organizations={organizations}
        onClose={() => setFormOpen(false)}
        onSubmitCreate={handleCreate}
      />

      <SupplierRelationshipDetailModal
        linkId={detailLinkId}
        organizationsMap={organizationsMap}
        onClose={() => setDetailLinkId(null)}
      />
    </div>
  );
}
