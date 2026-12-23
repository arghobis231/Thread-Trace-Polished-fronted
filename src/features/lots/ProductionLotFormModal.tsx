import React, { useEffect, useState } from 'react';
import { Modal } from '../../components/Modal';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { ConfidentialNotice } from '../../components/ConfidentialNotice';
import { DEMO_DEFAULTS } from '../../utils/demoDefaults';
import { formatEnumLabel, isValidUuid } from '../../utils/formatters';
import {
  AllocationMethod,
  LotKind,
  type CreateProductionLotRequest,
  type Facility,
  type Organization,
} from '../../types/api';

interface ProductionLotFormModalProps {
  open: boolean;
  organizations: Organization[];
  facilities: Facility[];
  activeBrandId: string;
  onClose: () => void;
  onSubmitCreate: (payload: CreateProductionLotRequest) => Promise<void>;
}

interface FormValues {
  brandId: string;
  supplierOrgId: string;
  facilityId: string;
  productStyleId: string;
  lotCode: string;
  lotKind: LotKind;
  materialType: string;
  allocationMethod: AllocationMethod;
  initialMassKg: string;
  initialPieceCount: string;
}

const INPUT_CLASS =
  'mt-1 block w-full rounded-lg border border-[var(--tt-input-border)] bg-[var(--tt-input-bg)] px-3 py-2 text-sm text-[var(--tt-text)] placeholder:text-[var(--tt-text-muted)] focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/20';

const ERROR_TEXT_CLASS = 'mt-1 text-xs text-[#8B2D29] dark:text-[#EEA8A4]';

export function ProductionLotFormModal({
  open,
  organizations,
  facilities,
  activeBrandId,
  onClose,
  onSubmitCreate,
}: ProductionLotFormModalProps) {
  const [values, setValues] = useState<FormValues>({
    brandId: activeBrandId || DEMO_DEFAULTS.brandId,
    supplierOrgId: DEMO_DEFAULTS.supplierOrgId,
    facilityId: DEMO_DEFAULTS.facilityId,
    productStyleId: DEMO_DEFAULTS.productStyleId,
    lotCode: '',
    lotKind: LotKind.MATERIAL,
    materialType: '',
    allocationMethod: AllocationMethod.MASS,
    initialMassKg: '',
    initialPieceCount: '',
  });

  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const brandCandidates = organizations.filter(
    (o) => o.orgType.toUpperCase() === 'BRAND'
  );
  const supplierCandidates = organizations.filter(
    (o) => o.orgType.toUpperCase() !== 'BRAND'
  );

  useEffect(() => {
    if (!open) return;

    setErrors({});
    setSubmitError(null);
    setConfirmOpen(false);

    const defaultBrand =
      activeBrandId ||
      brandCandidates.find((b) => b.id === DEMO_DEFAULTS.brandId)?.id ||
      brandCandidates[0]?.id ||
      DEMO_DEFAULTS.brandId;

    const defaultSupplier =
      supplierCandidates.find((s) => s.id === DEMO_DEFAULTS.supplierOrgId)?.id ||
      supplierCandidates[0]?.id ||
      DEMO_DEFAULTS.supplierOrgId;

    const defaultFacility =
      facilities.find((f) => f.id === DEMO_DEFAULTS.facilityId)?.id ||
      facilities[0]?.id ||
      DEMO_DEFAULTS.facilityId;

    setValues({
      brandId: defaultBrand,
      supplierOrgId: defaultSupplier,
      facilityId: defaultFacility,
      productStyleId: DEMO_DEFAULTS.productStyleId,
      lotCode: '',
      lotKind: LotKind.MATERIAL,
      materialType: '',
      allocationMethod: AllocationMethod.MASS,
      initialMassKg: '',
      initialPieceCount: '',
    });
  }, [open, activeBrandId, organizations, facilities]);

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof FormValues, string>> = {};

    if (!isValidUuid(values.brandId)) {
      nextErrors.brandId = 'Enter a valid Brand UUID.';
    }

    if (!isValidUuid(values.supplierOrgId)) {
      nextErrors.supplierOrgId = 'Enter a valid Supplier Organization UUID.';
    }

    if (!isValidUuid(values.facilityId)) {
      nextErrors.facilityId = 'Enter a valid Facility UUID.';
    }

    if (values.lotKind === LotKind.GARMENT && !isValidUuid(values.productStyleId)) {
      nextErrors.productStyleId = 'Enter a valid Product Style UUID for garment lots.';
    }

    if (!values.lotCode.trim()) {
      nextErrors.lotCode = 'Lot code is required.';
    }

    if (!values.materialType.trim()) {
      nextErrors.materialType = 'Material type is required.';
    }

    const massStr = values.initialMassKg.trim();
    const mass = Number(massStr);

    if (!massStr || !Number.isFinite(mass) || mass <= 0) {
      nextErrors.initialMassKg = 'Initial mass (kg) must be greater than 0.';
    }

    const pieceStr = values.initialPieceCount.trim();

    if (values.allocationMethod === AllocationMethod.PIECE_COUNT) {
      const pieces = Number(pieceStr);

      if (!pieceStr || !Number.isInteger(pieces) || pieces <= 0) {
        nextErrors.initialPieceCount =
          'Initial piece count must be a positive integer for PIECE_COUNT allocation.';
      }
    } else if (pieceStr) {
      const pieces = Number(pieceStr);

      if (!Number.isInteger(pieces) || pieces <= 0) {
        nextErrors.initialPieceCount =
          'Initial piece count must be a positive integer when supplied.';
      }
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
      const payload: CreateProductionLotRequest = {
        brandId: values.brandId.trim(),
        supplierOrgId: values.supplierOrgId.trim(),
        facilityId: values.facilityId.trim(),
        productStyleId:
          values.lotKind === LotKind.GARMENT
            ? values.productStyleId.trim()
            : null,
        lotCode: values.lotCode.trim(),
        lotKind: values.lotKind,
        materialType: values.materialType.trim(),
        allocationMethod: values.allocationMethod,
        initialMassKg: Number(values.initialMassKg.trim()),
      };

      if (values.initialPieceCount.trim() !== '') {
        payload.initialPieceCount = Number(values.initialPieceCount.trim());
      }

      await onSubmitCreate(payload);

      setConfirmOpen(false);
      onClose();
    } catch (err) {
      setConfirmOpen(false);
      setSubmitError(
        err instanceof Error ? err.message : 'Failed to create production lot.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Modal
        open={open}
        onClose={submitting ? () => undefined : onClose}
        title="Create Production Lot"
        subtitle="Register a new material, intermediate, or garment production lot."
        size="xl"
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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="lotCode"
                className="block text-xs font-medium text-[var(--tt-text-secondary)]"
              >
                Lot Code *
              </label>
              <input
                id="lotCode"
                type="text"
                value={values.lotCode}
                aria-invalid={Boolean(errors.lotCode)}
                onChange={(e) => setValues((p) => ({ ...p, lotCode: e.target.value }))}
                placeholder="e.g., LOT-2026-COT-001"
                className={`${INPUT_CLASS} font-mono`}
              />
              {errors.lotCode && <p className={ERROR_TEXT_CLASS}>{errors.lotCode}</p>}
            </div>

            <div>
              <label
                htmlFor="materialType"
                className="block text-xs font-medium text-[var(--tt-text-secondary)]"
              >
                Material Type *
              </label>
              <input
                id="materialType"
                type="text"
                value={values.materialType}
                aria-invalid={Boolean(errors.materialType)}
                onChange={(e) => setValues((p) => ({ ...p, materialType: e.target.value }))}
                placeholder="e.g., Organic Cotton Yarn"
                className={INPUT_CLASS}
              />
              {errors.materialType && <p className={ERROR_TEXT_CLASS}>{errors.materialType}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="lotKind"
                className="block text-xs font-medium text-[var(--tt-text-secondary)]"
              >
                Lot Kind *
              </label>
              <select
                id="lotKind"
                value={values.lotKind}
                onChange={(e) => {
                  const lotKind = e.target.value as LotKind;
                  setValues((p) => ({
                    ...p,
                    lotKind,
                    productStyleId:
                      lotKind === LotKind.GARMENT
                        ? DEMO_DEFAULTS.productStyleId
                        : '',
                  }));
                }}
                className={INPUT_CLASS}
              >
                {Object.values(LotKind).map((kind) => (
                  <option key={kind} value={kind}>
                    {formatEnumLabel(kind)} ({kind})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="allocationMethod"
                className="block text-xs font-medium text-[var(--tt-text-secondary)]"
              >
                Allocation Method *
              </label>
              <select
                id="allocationMethod"
                value={values.allocationMethod}
                onChange={(e) =>
                  setValues((p) => ({ ...p, allocationMethod: e.target.value as AllocationMethod }))
                }
                className={INPUT_CLASS}
              >
                {Object.values(AllocationMethod).map((method) => (
                  <option key={method} value={method}>
                    {formatEnumLabel(method)} ({method})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {values.lotKind === LotKind.GARMENT && (
            <div>
              <label
                htmlFor="productStyleId"
                className="block text-xs font-medium text-[var(--tt-text-secondary)]"
              >
                Product Style ID (UUID) *
              </label>
              <input
                id="productStyleId"
                type="text"
                value={values.productStyleId}
                aria-invalid={Boolean(errors.productStyleId)}
                onChange={(e) => setValues((p) => ({ ...p, productStyleId: e.target.value }))}
                className={`${INPUT_CLASS} font-mono text-xs`}
              />
              {errors.productStyleId && (
                <p className={ERROR_TEXT_CLASS}>{errors.productStyleId}</p>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="initialMassKg"
                className="block text-xs font-medium text-[var(--tt-text-secondary)]"
              >
                Initial Mass (kg) *
              </label>
              <input
                id="initialMassKg"
                type="number"
                step="0.0001"
                min="0.0001"
                value={values.initialMassKg}
                aria-invalid={Boolean(errors.initialMassKg)}
                onChange={(e) => setValues((p) => ({ ...p, initialMassKg: e.target.value }))}
                placeholder="e.g., 500.00"
                className={`${INPUT_CLASS} font-mono tabular-nums`}
              />
              {errors.initialMassKg && <p className={ERROR_TEXT_CLASS}>{errors.initialMassKg}</p>}
            </div>

            <div>
              <label
                htmlFor="initialPieceCount"
                className="block text-xs font-medium text-[var(--tt-text-secondary)]"
              >
                Initial Piece Count
                {values.allocationMethod === AllocationMethod.PIECE_COUNT ? ' *' : ''}
              </label>
              <input
                id="initialPieceCount"
                type="number"
                step="1"
                min="1"
                value={values.initialPieceCount}
                aria-invalid={Boolean(errors.initialPieceCount)}
                onChange={(e) => setValues((p) => ({ ...p, initialPieceCount: e.target.value }))}
                placeholder="e.g., 1200"
                className={`${INPUT_CLASS} font-mono tabular-nums`}
              />
              {errors.initialPieceCount && (
                <p className={ERROR_TEXT_CLASS}>{errors.initialPieceCount}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="lotBrandId"
                className="block text-xs font-medium text-[var(--tt-text-secondary)]"
              >
                Brand ID (UUID) *
              </label>
              <input
                id="lotBrandId"
                type="text"
                list="lot-brand-options"
                value={values.brandId}
                aria-invalid={Boolean(errors.brandId)}
                onChange={(e) => setValues((p) => ({ ...p, brandId: e.target.value }))}
                className={`${INPUT_CLASS} font-mono text-xs`}
              />
              <datalist id="lot-brand-options">
                {(brandCandidates.length > 0 ? brandCandidates : organizations).map((org) => (
                  <option key={org.id} value={org.id}>
                    {org.displayName} ({org.orgCode})
                  </option>
                ))}
              </datalist>
              {errors.brandId && <p className={ERROR_TEXT_CLASS}>{errors.brandId}</p>}
            </div>

            <div>
              <label
                htmlFor="lotSupplierId"
                className="block text-xs font-medium text-[var(--tt-text-secondary)]"
              >
                Supplier Organization ID (UUID) *
              </label>
              <input
                id="lotSupplierId"
                type="text"
                list="lot-supplier-options"
                value={values.supplierOrgId}
                aria-invalid={Boolean(errors.supplierOrgId)}
                onChange={(e) => setValues((p) => ({ ...p, supplierOrgId: e.target.value }))}
                className={`${INPUT_CLASS} font-mono text-xs`}
              />
              <datalist id="lot-supplier-options">
                {(supplierCandidates.length > 0 ? supplierCandidates : organizations).map((org) => (
                  <option key={org.id} value={org.id}>
                    {org.displayName} ({org.orgCode})
                  </option>
                ))}
              </datalist>
              {errors.supplierOrgId && <p className={ERROR_TEXT_CLASS}>{errors.supplierOrgId}</p>}
            </div>
          </div>

          <div>
            <label
              htmlFor="lotFacilityId"
              className="block text-xs font-medium text-[var(--tt-text-secondary)]"
            >
              Facility ID (UUID) *
            </label>
            <input
              id="lotFacilityId"
              type="text"
              list="lot-facility-options"
              value={values.facilityId}
              aria-invalid={Boolean(errors.facilityId)}
              onChange={(e) => setValues((p) => ({ ...p, facilityId: e.target.value }))}
              className={`${INPUT_CLASS} font-mono text-xs`}
            />
            <datalist id="lot-facility-options">
              {facilities.map((fac) => (
                <option key={fac.id} value={fac.id}>
                  {fac.facilityName} ({fac.facilityCode})
                </option>
              ))}
            </datalist>
            {errors.facilityId && <p className={ERROR_TEXT_CLASS}>{errors.facilityId}</p>}
          </div>

          <ConfidentialNotice fields={['confidentialUnitPrice', 'confidentialCurrency']} />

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
              Create Lot
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmedSave}
        loading={submitting}
        title="Confirm Production Lot Creation"
        message={`Create ${values.lotKind} lot "${values.lotCode.trim()}" (${values.materialType.trim()}) using ${values.allocationMethod} allocation?`}
        confirmLabel="Create Lot"
      />
    </>
  );
}
