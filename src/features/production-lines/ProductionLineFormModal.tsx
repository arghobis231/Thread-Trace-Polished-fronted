import React, { useEffect, useState } from 'react';
import { Modal } from '../../components/Modal';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { COMMON_PARTY_STATUSES, DEMO_DEFAULTS } from '../../utils/demoDefaults';
import { isValidUuid } from '../../utils/formatters';
import type { CreateProductionLineRequest, Facility } from '../../types/api';

interface ProductionLineFormModalProps {
  open: boolean;
  facilities: Facility[];
  defaultFacilityId?: string;
  onClose: () => void;
  onSubmitCreate: (facilityId: string, payload: CreateProductionLineRequest) => Promise<void>;
}

interface FormValues {
  facilityId: string;
  lineCode: string;
  lineName: string;
  processCapability: string;
  status: string;
}

const INPUT_CLASS =
  'mt-1 block w-full rounded-lg border border-[var(--tt-input-border)] bg-[var(--tt-input-bg)] px-3 py-2 text-sm text-[var(--tt-text)] placeholder:text-[var(--tt-text-muted)] focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/20';

const ERROR_TEXT_CLASS = 'mt-1 text-xs text-[#8B2D29] dark:text-[#EEA8A4]';

export function ProductionLineFormModal({
  open,
  facilities,
  defaultFacilityId,
  onClose,
  onSubmitCreate,
}: ProductionLineFormModalProps) {
  const [values, setValues] = useState<FormValues>({
    facilityId: '',
    lineCode: '',
    lineName: '',
    processCapability: '',
    status: 'ACTIVE',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setSubmitError(null);
    setConfirmOpen(false);
    const preferredFacility =
      (defaultFacilityId && defaultFacilityId !== 'ALL' ? defaultFacilityId : '') ||
      facilities.find((f) => f.id === DEMO_DEFAULTS.facilityId)?.id ||
      facilities[0]?.id ||
      DEMO_DEFAULTS.facilityId;

    setValues({
      facilityId: preferredFacility,
      lineCode: '',
      lineName: '',
      processCapability: '',
      status: 'ACTIVE',
    });
  }, [open, defaultFacilityId, facilities]);

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof FormValues, string>> = {};
    if (!isValidUuid(values.facilityId)) {
      nextErrors.facilityId = 'Select or enter a valid Facility UUID.';
    }
    if (!values.lineCode.trim()) {
      nextErrors.lineCode = 'Line code is required.';
    }
    if (!values.lineName.trim()) {
      nextErrors.lineName = 'Line name is required.';
    }
    if (!values.processCapability.trim()) {
      nextErrors.processCapability = 'Process capability is required.';
    }
    if (!values.status.trim()) {
      nextErrors.status = 'Status is required.';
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
      await onSubmitCreate(values.facilityId.trim(), {
        lineCode: values.lineCode.trim(),
        lineName: values.lineName.trim(),
        processCapability: values.processCapability.trim(),
        status: values.status.trim().toUpperCase(),
      });
      setConfirmOpen(false);
      onClose();
    } catch (err) {
      setConfirmOpen(false);
      setSubmitError(err instanceof Error ? err.message : 'Failed to create production line.');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedFacilityName =
    facilities.find((f) => f.id === values.facilityId)?.facilityName || values.facilityId;

  return (
    <>
      <Modal
        open={open}
        onClose={submitting ? () => undefined : onClose}
        title="Add Production Line"
        subtitle="Register a manufacturing or processing line under an active facility."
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
              htmlFor="lineFacilityId"
              className="block text-xs font-medium text-[var(--tt-text-secondary)]"
            >
              Facility *
            </label>
            {facilities.length > 0 ? (
              <select
                id="lineFacilityId"
                value={values.facilityId}
                aria-invalid={Boolean(errors.facilityId)}
                onChange={(e) => setValues((p) => ({ ...p, facilityId: e.target.value }))}
                className={INPUT_CLASS}
              >
                {facilities.map((fac) => (
                  <option key={fac.id} value={fac.id}>
                    {fac.facilityName} ({fac.facilityCode})
                  </option>
                ))}
              </select>
            ) : (
              <input
                id="lineFacilityId"
                type="text"
                value={values.facilityId}
                aria-invalid={Boolean(errors.facilityId)}
                onChange={(e) => setValues((p) => ({ ...p, facilityId: e.target.value }))}
                placeholder="Facility UUID"
                className={`${INPUT_CLASS} font-mono`}
              />
            )}
            {errors.facilityId && <p className={ERROR_TEXT_CLASS}>{errors.facilityId}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="lineCode"
                className="block text-xs font-medium text-[var(--tt-text-secondary)]"
              >
                Line Code *
              </label>
              <input
                id="lineCode"
                type="text"
                value={values.lineCode}
                aria-invalid={Boolean(errors.lineCode)}
                onChange={(e) => setValues((p) => ({ ...p, lineCode: e.target.value }))}
                placeholder="e.g., LINE-SEW-04"
                className={`${INPUT_CLASS} font-mono`}
              />
              {errors.lineCode && <p className={ERROR_TEXT_CLASS}>{errors.lineCode}</p>}
            </div>

            <div>
              <label
                htmlFor="lineStatus"
                className="block text-xs font-medium text-[var(--tt-text-secondary)]"
              >
                Status *
              </label>
              <input
                id="lineStatus"
                type="text"
                list="line-status-options"
                value={values.status}
                aria-invalid={Boolean(errors.status)}
                onChange={(e) => setValues((p) => ({ ...p, status: e.target.value }))}
                placeholder="ACTIVE"
                className={INPUT_CLASS}
              />
              <datalist id="line-status-options">
                {COMMON_PARTY_STATUSES.map((st) => (
                  <option key={st} value={st} />
                ))}
              </datalist>
              {errors.status && <p className={ERROR_TEXT_CLASS}>{errors.status}</p>}
            </div>
          </div>

          <div>
            <label
              htmlFor="lineName"
              className="block text-xs font-medium text-[var(--tt-text-secondary)]"
            >
              Line Name *
            </label>
            <input
              id="lineName"
              type="text"
              value={values.lineName}
              aria-invalid={Boolean(errors.lineName)}
              onChange={(e) => setValues((p) => ({ ...p, lineName: e.target.value }))}
              placeholder="e.g., Woven Garment Assembly Line 4"
              className={INPUT_CLASS}
            />
            {errors.lineName && <p className={ERROR_TEXT_CLASS}>{errors.lineName}</p>}
          </div>

          <div>
            <label
              htmlFor="processCapability"
              className="block text-xs font-medium text-[var(--tt-text-secondary)]"
            >
              Process Capability *
            </label>
            <input
              id="processCapability"
              type="text"
              value={values.processCapability}
              aria-invalid={Boolean(errors.processCapability)}
              onChange={(e) => setValues((p) => ({ ...p, processCapability: e.target.value }))}
              placeholder="e.g., CUT_MAKE_TRIM or REACTIVE_DYEING"
              className={INPUT_CLASS}
            />
            {errors.processCapability && (
              <p className={ERROR_TEXT_CLASS}>{errors.processCapability}</p>
            )}
          </div>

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
              Create Production Line
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmedSave}
        loading={submitting}
        title="Confirm Production Line Creation"
        message={`Add production line "${values.lineName.trim()}" (${values.lineCode.trim()}) to facility "${selectedFacilityName}"?`}
        confirmLabel="Create Production Line"
      />
    </>
  );
}
