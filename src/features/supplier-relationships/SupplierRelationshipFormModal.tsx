import React, { useEffect, useState } from 'react';
import { Modal } from '../../components/Modal';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { ConfidentialNotice } from '../../components/ConfidentialNotice';
import { COMMON_PARTY_STATUSES, DEMO_DEFAULTS } from '../../utils/demoDefaults';
import { isValidUuid } from '../../utils/formatters';
import type { CreateBrandSupplierLinkRequest, Organization } from '../../types/api';

interface SupplierRelationshipFormModalProps {
  open: boolean;
  organizations: Organization[];
  onClose: () => void;
  onSubmitCreate: (payload: CreateBrandSupplierLinkRequest) => Promise<void>;
}

interface FormValues {
  brandId: string;
  supplierOrgId: string;
  tierLevel: string;
  relationshipStatus: string;
}

const INPUT_CLASS =
  'mt-1 block w-full rounded-lg border border-[var(--tt-input-border)] bg-[var(--tt-input-bg)] px-3 py-2 text-sm text-[var(--tt-text)] placeholder:text-[var(--tt-text-muted)] focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/20';

const ERROR_TEXT_CLASS = 'mt-1 text-xs text-[#8B2D29] dark:text-[#EEA8A4]';

export function SupplierRelationshipFormModal({
  open,
  organizations,
  onClose,
  onSubmitCreate,
}: SupplierRelationshipFormModalProps) {
  const [values, setValues] = useState<FormValues>({
    brandId: DEMO_DEFAULTS.brandId,
    supplierOrgId: DEMO_DEFAULTS.supplierOrgId,
    tierLevel: '1',
    relationshipStatus: 'ACTIVE',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const brandCandidates = organizations.filter((o) => o.orgType.toUpperCase() === 'BRAND');
  const supplierCandidates = organizations.filter((o) => o.orgType.toUpperCase() !== 'BRAND');

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setSubmitError(null);
    setConfirmOpen(false);
    const defaultBrand =
      brandCandidates.find((b) => b.id === DEMO_DEFAULTS.brandId)?.id ||
      brandCandidates[0]?.id ||
      DEMO_DEFAULTS.brandId;
    const defaultSupplier =
      supplierCandidates.find((s) => s.id === DEMO_DEFAULTS.supplierOrgId)?.id ||
      supplierCandidates[0]?.id ||
      DEMO_DEFAULTS.supplierOrgId;

    setValues({
      brandId: defaultBrand,
      supplierOrgId: defaultSupplier,
      tierLevel: '1',
      relationshipStatus: 'ACTIVE',
    });
  }, [open, organizations]);

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof FormValues, string>> = {};
    if (!isValidUuid(values.brandId)) {
      nextErrors.brandId = 'Valid Brand UUID is required.';
    }
    if (!isValidUuid(values.supplierOrgId)) {
      nextErrors.supplierOrgId = 'Valid Supplier Organization UUID is required.';
    }
    if (values.brandId.trim() === values.supplierOrgId.trim()) {
      nextErrors.supplierOrgId = 'Brand and supplier must be different organizations.';
    }
    const tier = Number(values.tierLevel);
    if (!Number.isInteger(tier) || tier < 1 || tier > 10) {
      nextErrors.tierLevel = 'Tier level must be an integer between 1 and 10.';
    }
    if (!values.relationshipStatus.trim()) {
      nextErrors.relationshipStatus = 'Relationship status is required.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!validate()) return;
    setConfirmOpen(true);
  };

  const handleConfirmedSave = async () => {
    setSubmitting(true);
    setSubmitError(null);
    try {
      await onSubmitCreate({
        brandId: values.brandId.trim(),
        supplierOrgId: values.supplierOrgId.trim(),
        tierLevel: Number(values.tierLevel),
        relationshipStatus: values.relationshipStatus.trim().toUpperCase(),
      });
      setConfirmOpen(false);
      onClose();
    } catch (err) {
      setConfirmOpen(false);
      setSubmitError(
        err instanceof Error ? err.message : 'Failed to create brand-supplier relationship.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const brandName =
    organizations.find((o) => o.id === values.brandId)?.displayName || values.brandId;
  const supplierName =
    organizations.find((o) => o.id === values.supplierOrgId)?.displayName || values.supplierOrgId;

  return (
    <>
      <Modal
        open={open}
        onClose={submitting ? () => undefined : onClose}
        title="Add Supplier Relationship"
        subtitle="Establish a supply-chain tier link between a brand and supplier organization."
      >
        <form onSubmit={handleFormSubmit} className="space-y-4" noValidate>
          {submitError && (
            <div
              role="alert"
              className="rounded-lg border border-[#E6C2C0] bg-[#FBECEB] px-3.5 py-2.5 text-sm text-[#7F2925] dark:border-[#623C3B] dark:bg-[#3A2222] dark:text-[#F5C6C3]"
            >
              {submitError}
            </div>
          )}

          <div>
            <label
              htmlFor="relBrandId"
              className="block text-xs font-medium text-[var(--tt-text-secondary)]"
            >
              Brand Organization *
            </label>
            {organizations.length > 0 ? (
              <select
                id="relBrandId"
                value={values.brandId}
                aria-invalid={Boolean(errors.brandId)}
                onChange={(e) => setValues((p) => ({ ...p, brandId: e.target.value }))}
                className={INPUT_CLASS}
              >
                {(brandCandidates.length > 0 ? brandCandidates : organizations).map((org) => (
                  <option key={org.id} value={org.id}>
                    {org.displayName} ({org.orgCode} · {org.orgType})
                  </option>
                ))}
              </select>
            ) : (
              <input
                id="relBrandId"
                type="text"
                value={values.brandId}
                aria-invalid={Boolean(errors.brandId)}
                onChange={(e) => setValues((p) => ({ ...p, brandId: e.target.value }))}
                className={`${INPUT_CLASS} font-mono`}
              />
            )}
            {errors.brandId && <p className={ERROR_TEXT_CLASS}>{errors.brandId}</p>}
          </div>

          <div>
            <label
              htmlFor="relSupplierId"
              className="block text-xs font-medium text-[var(--tt-text-secondary)]"
            >
              Supplier Organization *
            </label>
            {organizations.length > 0 ? (
              <select
                id="relSupplierId"
                value={values.supplierOrgId}
                aria-invalid={Boolean(errors.supplierOrgId)}
                onChange={(e) => setValues((p) => ({ ...p, supplierOrgId: e.target.value }))}
                className={INPUT_CLASS}
              >
                {(supplierCandidates.length > 0 ? supplierCandidates : organizations).map((org) => (
                  <option key={org.id} value={org.id}>
                    {org.displayName} ({org.orgCode} · {org.orgType})
                  </option>
                ))}
              </select>
            ) : (
              <input
                id="relSupplierId"
                type="text"
                value={values.supplierOrgId}
                aria-invalid={Boolean(errors.supplierOrgId)}
                onChange={(e) => setValues((p) => ({ ...p, supplierOrgId: e.target.value }))}
                className={`${INPUT_CLASS} font-mono`}
              />
            )}
            {errors.supplierOrgId && <p className={ERROR_TEXT_CLASS}>{errors.supplierOrgId}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="tierLevel"
                className="block text-xs font-medium text-[var(--tt-text-secondary)]"
              >
                Supply-Chain Tier Level *
              </label>
              <input
                id="tierLevel"
                type="number"
                min={1}
                max={10}
                value={values.tierLevel}
                aria-invalid={Boolean(errors.tierLevel)}
                onChange={(e) => setValues((p) => ({ ...p, tierLevel: e.target.value }))}
                className={`${INPUT_CLASS} tabular-nums`}
              />
              {errors.tierLevel && <p className={ERROR_TEXT_CLASS}>{errors.tierLevel}</p>}
            </div>

            <div>
              <label
                htmlFor="relStatus"
                className="block text-xs font-medium text-[var(--tt-text-secondary)]"
              >
                Relationship Status *
              </label>
              <input
                id="relStatus"
                type="text"
                list="rel-status-options"
                value={values.relationshipStatus}
                aria-invalid={Boolean(errors.relationshipStatus)}
                onChange={(e) => setValues((p) => ({ ...p, relationshipStatus: e.target.value }))}
                placeholder="ACTIVE"
                className={INPUT_CLASS}
              />
              <datalist id="rel-status-options">
                {COMMON_PARTY_STATUSES.map((st) => (
                  <option key={st} value={st} />
                ))}
              </datalist>
              {errors.relationshipStatus && (
                <p className={ERROR_TEXT_CLASS}>{errors.relationshipStatus}</p>
              )}
            </div>
          </div>

          <ConfidentialNotice
            fields={[
              'confidentialContractRef',
              'confidentialDefaultUnitPrice',
              'confidentialCurrency',
            ]}
          />

          <div className="flex items-center justify-end gap-3 border-t border-[var(--tt-border)] pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="whitespace-nowrap rounded-lg border border-[var(--tt-border-strong)] bg-[var(--tt-surface)] px-4 py-2 text-sm font-medium text-[var(--tt-text-secondary)] transition-colors hover:bg-[var(--tt-surface-elevated)] hover:text-[var(--tt-text)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="whitespace-nowrap rounded-lg bg-[var(--tt-accent)] px-4 py-2 text-sm font-semibold text-[var(--tt-accent-fg)] transition-colors hover:bg-[var(--tt-accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tt-ring)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              Create Relationship
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmedSave}
        loading={submitting}
        title="Confirm Supplier Relationship"
        message={`Create a Tier ${values.tierLevel} relationship between "${brandName}" and "${supplierName}"?`}
        confirmLabel="Create Relationship"
      />
    </>
  );
}
