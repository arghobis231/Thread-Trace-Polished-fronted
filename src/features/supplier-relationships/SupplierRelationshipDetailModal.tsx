import { useEffect, useState } from 'react';
import { supplierRelationshipsApi } from '../../api/supplierRelationships';
import { Modal } from '../../components/Modal';
import { StatusIndicator } from '../../components/StatusIndicator';
import { ErrorBanner } from '../../components/DataStates';
import { ConfidentialNotice } from '../../components/ConfidentialNotice';
import { formatDateTime } from '../../utils/formatters';
import type { BrandSupplierLink, Organization } from '../../types/api';

interface SupplierRelationshipDetailModalProps {
  linkId: string | null;
  organizationsMap: Map<string, Organization>;
  onClose: () => void;
}

export function SupplierRelationshipDetailModal({
  linkId,
  organizationsMap,
  onClose,
}: SupplierRelationshipDetailModalProps) {
  const [link, setLink] = useState<BrandSupplierLink | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!linkId) {
      setLink(null);
      setError(null);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    supplierRelationshipsApi
      .getById(linkId, controller.signal)
      .then((data) => {
        setLink(data);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(
          err instanceof Error ? err.message : 'Unable to load supplier relationship details.'
        );
      })
      .finally(() => {
        setLoading(false);
      });

    return () => controller.abort();
  }, [linkId]);

  const brandOrg = link ? organizationsMap.get(link.brandId) : undefined;
  const supplierOrg = link ? organizationsMap.get(link.supplierOrgId) : undefined;

  return (
    <Modal
      open={Boolean(linkId)}
      onClose={onClose}
      title="Brand-Supplier Relationship Details"
      subtitle={link ? `Tier ${link.tierLevel} Supply-Chain Link` : undefined}
    >
      {loading && (
        <div
          className="space-y-4 py-1"
          aria-busy="true"
          aria-label="Loading supplier relationship details"
        >
          <div className="h-16 w-full animate-pulse rounded-lg bg-[var(--tt-surface-elevated)]" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="h-10 animate-pulse rounded bg-[var(--tt-surface-elevated)] sm:col-span-2" />
            <div className="h-12 animate-pulse rounded bg-[var(--tt-surface-elevated)]" />
            <div className="h-12 animate-pulse rounded bg-[var(--tt-surface-elevated)]" />
            <div className="h-10 animate-pulse rounded bg-[var(--tt-surface-elevated)]" />
            <div className="h-10 animate-pulse rounded bg-[var(--tt-surface-elevated)]" />
          </div>
        </div>
      )}

      {error && (
        <ErrorBanner
          title="Could not load relationship"
          message={error}
          endpoint={linkId ? `/api/party/brand-supplier-links/${linkId}` : undefined}
        />
      )}

      {!loading && !error && link && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--tt-border)] bg-[var(--tt-surface-warm)] px-4 py-3">
            <div>
              <p className="text-xs font-medium text-[var(--tt-text-muted)]">Tier Level</p>
              <p className="mt-0.5 text-base font-semibold text-[var(--tt-copper-text)] tabular-nums">
                Tier {link.tierLevel}
              </p>
            </div>
            <StatusIndicator status={link.relationshipStatus} />
          </div>

          <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium text-[var(--tt-text-muted)]">Link ID</dt>
              <dd className="mt-1 break-all font-mono text-xs text-[var(--tt-text-secondary)]">
                {link.id}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-[var(--tt-text-muted)]">
                Brand Organization
              </dt>
              <dd className="mt-1 text-sm font-medium text-[var(--tt-text)]">
                {brandOrg ? brandOrg.displayName : 'Unknown Organization'}
              </dd>
              <dd className="mt-0.5 break-all font-mono text-xs text-[var(--tt-text-muted)]">
                {link.brandId}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-[var(--tt-text-muted)]">
                Supplier Organization
              </dt>
              <dd className="mt-1 text-sm font-medium text-[var(--tt-text)]">
                {supplierOrg ? supplierOrg.displayName : 'Unknown Organization'}
              </dd>
              <dd className="mt-0.5 break-all font-mono text-xs text-[var(--tt-text-muted)]">
                {link.supplierOrgId}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium text-[var(--tt-text-muted)]">Created At</dt>
              <dd className="mt-1 text-sm text-[var(--tt-text-secondary)] tabular-nums">
                {formatDateTime(link.createdAt)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[var(--tt-text-muted)]">Last Updated</dt>
              <dd className="mt-1 text-sm text-[var(--tt-text-secondary)] tabular-nums">
                {formatDateTime(link.updatedAt)}
              </dd>
            </div>
          </dl>

          <ConfidentialNotice
            fields={[
              'confidentialContractRef',
              'confidentialDefaultUnitPrice',
              'confidentialCurrency',
            ]}
          />
        </div>
      )}
    </Modal>
  );
}
