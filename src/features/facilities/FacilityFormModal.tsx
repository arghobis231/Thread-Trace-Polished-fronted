import React, { useEffect, useState } from 'react';
import { Modal } from '../../components/Modal';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { ConfidentialNotice } from '../../components/ConfidentialNotice';
import {
  COMMON_FACILITY_TYPES,
  COMMON_PARTY_STATUSES,
  DEMO_DEFAULTS,
} from '../../utils/demoDefaults';
import { isValidUuid } from '../../utils/formatters';
import type { CreateFacilityRequest, Organization } from '../../types/api';

interface FacilityFormModalProps {
  open: boolean;
  organizations: Organization[];
  defaultOrganizationId?: string;
  onClose: () => void;
  onSubmitCreate: (organizationId: string, payload: CreateFacilityRequest) => Promise<void>;
}

interface FormValues {
  organizationId: string;
  facilityCode: string;
  facilityName: string;
  facilityType: string;
  countryCode: string;
  publicRegionLabel: string;
  status: string;
}

const INPUT_CLASS =
  'mt-1 block w-full rounded-lg border border-[var(--tt-input-border)] bg-[var(--tt-input-bg)] px-3 py-2 text-sm text-[var(--tt-text)] placeholder:text-[var(--tt-text-muted)] focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/20';

const ERROR_TEXT_CLASS = 'mt-1 text-xs text-[#8B2D29] dark:text-[#EEA8A4]';

export function FacilityFormModal({
  open,
  organizations,
  defaultOrganizationId,
  onClose,
  onSubmitCreate,
}: FacilityFormModalProps) {
  const [values, setValues] = useState<FormValues>({
    organizationId: '',
    facilityCode: '',
    facilityName: '',
    facilityType: 'GARMENT_FACTORY',
    countryCode: 'BD',
    publicRegionLabel: '',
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
    const preferredOrg =
      (defaultOrganizationId && defaultOrganizationId !== 'ALL' ? defaultOrganizationId : '') ||
      organizations.find((o) => o.id === DEMO_DEFAULTS.supplierOrgId)?.id ||
      organizations[0]?.id ||
      DEMO_DEFAULTS.supplierOrgId;

    setValues({
      organizationId: preferredOrg,
      facilityCode: '',
      facilityName: '',
      facilityType: 'GARMENT_FACTORY',
      countryCode: 'BD',
      publicRegionLabel: '',
      status: 'ACTIVE',
    });
  }, [open, defaultOrganizationId, organizations]);

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof FormValues, string>> = {};
    if (!isValidUuid(values.organizationId)) {
      nextErrors.organizationId = 'Select a valid organization (UUID required).';
    }
    if (!values.facilityCode.trim()) {
      nextErrors.facilityCode = 'Facility code is required.';
    }
    if (!values.facilityName.trim()) {
      nextErrors.facilityName = 'Facility name is required.';
    }
    if (!values.facilityType.trim()) {
      nextErrors.facilityType = 'Facility type is required.';
    }
    if (!/^[A-Za-z]{2}$/.test(values.countryCode.trim())) {
      nextErrors.countryCode = 'Use a 2-letter ISO country code (e.g., BD, US).';
    }
    if (!values.publicRegionLabel.trim()) {
      nextErrors.publicRegionLabel = 'Public region label is required.';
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
      await onSubmitCreate(values.organizationId.trim(), {
        facilityCode: values.facilityCode.trim(),
        facilityName: values.facilityName.trim(),
        facilityType: values.facilityType.trim().toUpperCase(),
        countryCode: values.countryCode.trim().toUpperCase(),
        publicRegionLabel: values.publicRegionLabel.trim(),
        status: values.status.trim().toUpperCase(),
      });
      setConfirmOpen(false);
      onClose();
    } catch (err) {
      setConfirmOpen(false);
      setSubmitError(err instanceof Error ? err.message : 'Failed to register facility.');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedOrgName =
    organizations.find((o) => o.id === values.organizationId)?.displayName || values.organizationId;

  return (
    <>
      <Modal
        open={open}
        onClose={submitting ? () => undefined : onClose}
        title="Add Facility"
        subtitle="Register a manufacturing, spinning, dyeing, or finishing facility."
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
              htmlFor="facilityOrgId"
              className="block text-xs font-medium text-[var(--tt-text-secondary)]"
            >
              Parent Organization *
            </label>
            {organizations.length > 0 ? (
              <select
                id="facilityOrgId"
                value={values.organizationId}
                aria-invalid={Boolean(errors.organizationId)}
                onChange={(e) => setValues((p) => ({ ...p, organizationId: e.target.value }))}
                className={INPUT_CLASS}
              >
                {organizations.map((org) => (
                  <option key={org.id} value={org.id}>
                    {org.displayName} ({org.orgCode} · {org.orgType})
                  </option>
                ))}
              </select>
            ) : (
              <input
                id="facilityOrgId"
                type="text"
                value={values.organizationId}
                aria-invalid={Boolean(errors.organizationId)}
                onChange={(e) => setValues((p) => ({ ...p, organizationId: e.target.value }))}
                placeholder="Organization UUID"
                className={`${INPUT_CLASS} font-mono`}
              />
            )}
            {errors.organizationId && (
              <p className={ERROR_TEXT_CLASS}>{errors.organizationId}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="facilityCode"
                className="block text-xs font-medium text-[var(--tt-text-secondary)]"
              >
                Facility Code *
              </label>
              <input
                id="facilityCode"
                type="text"
                value={values.facilityCode}
                aria-invalid={Boolean(errors.facilityCode)}
                onChange={(e) => setValues((p) => ({ ...p, facilityCode: e.target.value }))}
                placeholder="e.g., FAC-DHK-02"
                className={`${INPUT_CLASS} font-mono`}
              />
              {errors.facilityCode && <p className={ERROR_TEXT_CLASS}>{errors.facilityCode}</p>}
            </div>

            <div>
              <label
                htmlFor="facilityType"
                className="block text-xs font-medium text-[var(--tt-text-secondary)]"
              >
                Facility Type *
              </label>
              <input
                id="facilityType"
                type="text"
                list="facility-type-options"
                value={values.facilityType}
                aria-invalid={Boolean(errors.facilityType)}
                onChange={(e) => setValues((p) => ({ ...p, facilityType: e.target.value }))}
                placeholder="GARMENT_FACTORY"
                className={INPUT_CLASS}
              />
              <datalist id="facility-type-options">
                {COMMON_FACILITY_TYPES.map((type) => (
                  <option key={type} value={type} />
                ))}
              </datalist>
              {errors.facilityType && <p className={ERROR_TEXT_CLASS}>{errors.facilityType}</p>}
            </div>
          </div>

          <div>
            <label
              htmlFor="facilityName"
              className="block text-xs font-medium text-[var(--tt-text-secondary)]"
            >
              Facility Name *
            </label>
            <input
              id="facilityName"
              type="text"
              value={values.facilityName}
              aria-invalid={Boolean(errors.facilityName)}
              onChange={(e) => setValues((p) => ({ ...p, facilityName: e.target.value }))}
              placeholder="e.g., Savar Weaving & Sewing Unit 2"
              className={INPUT_CLASS}
            />
            {errors.facilityName && <p className={ERROR_TEXT_CLASS}>{errors.facilityName}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="facilityCountry"
                className="block text-xs font-medium text-[var(--tt-text-secondary)]"
              >
                Country Code *
              </label>
              <input
                id="facilityCountry"
                type="text"
                maxLength={2}
                value={values.countryCode}
                aria-invalid={Boolean(errors.countryCode)}
                onChange={(e) =>
                  setValues((p) => ({ ...p, countryCode: e.target.value.toUpperCase() }))
                }
                placeholder="BD"
                className={`${INPUT_CLASS} font-mono uppercase`}
              />
              {errors.countryCode && <p className={ERROR_TEXT_CLASS}>{errors.countryCode}</p>}
            </div>

            <div>
              <label
                htmlFor="facilityRegion"
                className="block text-xs font-medium text-[var(--tt-text-secondary)]"
              >
                Public Region Label *
              </label>
              <input
                id="facilityRegion"
                type="text"
                value={values.publicRegionLabel}
                aria-invalid={Boolean(errors.publicRegionLabel)}
                onChange={(e) => setValues((p) => ({ ...p, publicRegionLabel: e.target.value }))}
                placeholder="e.g., Gazipur District"
                className={INPUT_CLASS}
              />
              {errors.publicRegionLabel && (
                <p className={ERROR_TEXT_CLASS}>{errors.publicRegionLabel}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="facilityStatus"
                className="block text-xs font-medium text-[var(--tt-text-secondary)]"
              >
                Status *
              </label>
              <input
                id="facilityStatus"
                type="text"
                list="facility-status-options"
                value={values.status}
                aria-invalid={Boolean(errors.status)}
                onChange={(e) => setValues((p) => ({ ...p, status: e.target.value }))}
                placeholder="ACTIVE"
                className={INPUT_CLASS}
              />
              <datalist id="facility-status-options">
                {COMMON_PARTY_STATUSES.map((st) => (
                  <option key={st} value={st} />
                ))}
              </datalist>
              {errors.status && <p className={ERROR_TEXT_CLASS}>{errors.status}</p>}
            </div>
          </div>

          <ConfidentialNotice
            fields={['confidentialExactAddress', 'confidentialWorkerCount']}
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
              Create Facility
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmedSave}
        loading={submitting}
        title="Confirm Facility Creation"
        message={`Register facility "${values.facilityName.trim()}" (${values.facilityCode.trim()}) under organization "${selectedOrgName}"?`}
        confirmLabel="Create Facility"
      />
    </>
  );
}
