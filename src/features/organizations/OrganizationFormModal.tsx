import React, { useEffect, useState } from 'react';
import { Modal } from '../../components/Modal';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { ConfidentialNotice } from '../../components/ConfidentialNotice';
import { COMMON_ORG_TYPES, COMMON_PARTY_STATUSES } from '../../utils/demoDefaults';
import type {
  CreateOrganizationRequest,
  Organization,
  UpdateOrganizationRequest,
} from '../../types/api';

interface OrganizationFormModalProps {
  open: boolean;
  mode: 'create' | 'edit';
  organization?: Organization | null;
  onClose: () => void;
  onSubmitCreate: (payload: CreateOrganizationRequest) => Promise<void>;
  onSubmitEdit: (organizationId: string, payload: UpdateOrganizationRequest) => Promise<void>;
}

interface FormValues {
  orgCode: string;
  legalName: string;
  displayName: string;
  orgType: string;
  countryCode: string;
  publicRegionLabel: string;
  status: string;
}

const INPUT_CLASS =
  'mt-1 block w-full rounded-lg border border-[var(--tt-input-border)] bg-[var(--tt-input-bg)] px-3 py-2 text-sm text-[var(--tt-text)] placeholder:text-[var(--tt-text-muted)] focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/20 disabled:cursor-not-allowed disabled:bg-[var(--tt-surface-elevated)] disabled:text-[var(--tt-text-muted)]';

const ERROR_TEXT_CLASS = 'mt-1 text-xs text-[#8B2D29] dark:text-[#EEA8A4]';

export function OrganizationFormModal({
  open,
  mode,
  organization,
  onClose,
  onSubmitCreate,
  onSubmitEdit,
}: OrganizationFormModalProps) {
  const [values, setValues] = useState<FormValues>({
    orgCode: '',
    legalName: '',
    displayName: '',
    orgType: 'SUPPLIER',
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
    if (mode === 'edit' && organization) {
      setValues({
        orgCode: organization.orgCode || '',
        legalName: organization.legalName || '',
        displayName: organization.displayName || '',
        orgType: organization.orgType || 'SUPPLIER',
        countryCode: organization.countryCode || '',
        publicRegionLabel: organization.publicRegionLabel || '',
        status: organization.status || 'ACTIVE',
      });
    } else {
      setValues({
        orgCode: '',
        legalName: '',
        displayName: '',
        orgType: 'SUPPLIER',
        countryCode: 'BD',
        publicRegionLabel: '',
        status: 'ACTIVE',
      });
    }
  }, [open, mode, organization]);

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof FormValues, string>> = {};
    if (mode === 'create' && !values.orgCode.trim()) {
      nextErrors.orgCode = 'Organization code is required.';
    }
    if (!values.legalName.trim()) {
      nextErrors.legalName = 'Legal name is required.';
    }
    if (!values.displayName.trim()) {
      nextErrors.displayName = 'Display name is required.';
    }
    if (mode === 'create' && !values.orgType.trim()) {
      nextErrors.orgType = 'Organization type is required.';
    }
    if (!/^[A-Za-z]{2}$/.test(values.countryCode.trim())) {
      nextErrors.countryCode = 'Use a 2-letter ISO country code (e.g., BD, US, DE).';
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
      if (mode === 'create') {
        await onSubmitCreate({
          orgCode: values.orgCode.trim(),
          legalName: values.legalName.trim(),
          displayName: values.displayName.trim(),
          orgType: values.orgType.trim().toUpperCase(),
          countryCode: values.countryCode.trim().toUpperCase(),
          publicRegionLabel: values.publicRegionLabel.trim(),
          status: values.status.trim().toUpperCase(),
        });
      } else if (organization) {
        await onSubmitEdit(organization.id, {
          legalName: values.legalName.trim(),
          displayName: values.displayName.trim(),
          countryCode: values.countryCode.trim().toUpperCase(),
          publicRegionLabel: values.publicRegionLabel.trim(),
          status: values.status.trim().toUpperCase(),
        });
      }
      setConfirmOpen(false);
      onClose();
    } catch (err) {
      setConfirmOpen(false);
      setSubmitError(err instanceof Error ? err.message : 'Failed to save organization.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Modal
        open={open}
        onClose={submitting ? () => undefined : onClose}
        title={mode === 'create' ? 'Add Organization' : 'Edit Organization'}
        subtitle={
          mode === 'create'
            ? 'Register a new supply-chain organization in the party directory.'
            : 'Update profile and status details for this registered organization.'
        }
      >
        <form id="organization-form" onSubmit={handleFormSubmit} className="space-y-4" noValidate>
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
                htmlFor="orgCode"
                className="block text-xs font-medium text-[var(--tt-text-secondary)]"
              >
                Organization Code {mode === 'create' ? '*' : '(Immutable)'}
              </label>
              <input
                id="orgCode"
                type="text"
                value={values.orgCode}
                disabled={mode === 'edit'}
                aria-invalid={Boolean(errors.orgCode)}
                onChange={(e) => setValues((p) => ({ ...p, orgCode: e.target.value }))}
                placeholder="e.g., ORG-SUP-01"
                className={`${INPUT_CLASS} font-mono`}
              />
              {errors.orgCode && <p className={ERROR_TEXT_CLASS}>{errors.orgCode}</p>}
            </div>

            <div>
              <label
                htmlFor="orgType"
                className="block text-xs font-medium text-[var(--tt-text-secondary)]"
              >
                Organization Type {mode === 'create' ? '*' : '(Immutable)'}
              </label>
              <input
                id="orgType"
                type="text"
                list="org-type-options"
                value={values.orgType}
                disabled={mode === 'edit'}
                aria-invalid={Boolean(errors.orgType)}
                onChange={(e) => setValues((p) => ({ ...p, orgType: e.target.value }))}
                placeholder="BRAND or SUPPLIER"
                className={INPUT_CLASS}
              />
              <datalist id="org-type-options">
                {COMMON_ORG_TYPES.map((type) => (
                  <option key={type} value={type} />
                ))}
              </datalist>
              {errors.orgType && <p className={ERROR_TEXT_CLASS}>{errors.orgType}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="displayName"
                className="block text-xs font-medium text-[var(--tt-text-secondary)]"
              >
                Display Name *
              </label>
              <input
                id="displayName"
                type="text"
                value={values.displayName}
                aria-invalid={Boolean(errors.displayName)}
                onChange={(e) => setValues((p) => ({ ...p, displayName: e.target.value }))}
                placeholder="e.g., Padma Textile Works"
                className={INPUT_CLASS}
              />
              {errors.displayName && <p className={ERROR_TEXT_CLASS}>{errors.displayName}</p>}
            </div>

            <div>
              <label
                htmlFor="legalName"
                className="block text-xs font-medium text-[var(--tt-text-secondary)]"
              >
                Legal Name *
              </label>
              <input
                id="legalName"
                type="text"
                value={values.legalName}
                aria-invalid={Boolean(errors.legalName)}
                onChange={(e) => setValues((p) => ({ ...p, legalName: e.target.value }))}
                placeholder="e.g., Padma Textile Works Ltd."
                className={INPUT_CLASS}
              />
              {errors.legalName && <p className={ERROR_TEXT_CLASS}>{errors.legalName}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="countryCode"
                className="block text-xs font-medium text-[var(--tt-text-secondary)]"
              >
                Country Code (ISO 2) *
              </label>
              <input
                id="countryCode"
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
                htmlFor="publicRegionLabel"
                className="block text-xs font-medium text-[var(--tt-text-secondary)]"
              >
                Public Region Label *
              </label>
              <input
                id="publicRegionLabel"
                type="text"
                value={values.publicRegionLabel}
                aria-invalid={Boolean(errors.publicRegionLabel)}
                onChange={(e) => setValues((p) => ({ ...p, publicRegionLabel: e.target.value }))}
                placeholder="e.g., Dhaka Division"
                className={INPUT_CLASS}
              />
              {errors.publicRegionLabel && (
                <p className={ERROR_TEXT_CLASS}>{errors.publicRegionLabel}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="orgStatus"
                className="block text-xs font-medium text-[var(--tt-text-secondary)]"
              >
                Status *
              </label>
              <input
                id="orgStatus"
                type="text"
                list="org-status-options"
                value={values.status}
                aria-invalid={Boolean(errors.status)}
                onChange={(e) => setValues((p) => ({ ...p, status: e.target.value }))}
                placeholder="ACTIVE"
                className={INPUT_CLASS}
              />
              <datalist id="org-status-options">
                {COMMON_PARTY_STATUSES.map((st) => (
                  <option key={st} value={st} />
                ))}
              </datalist>
              {errors.status && <p className={ERROR_TEXT_CLASS}>{errors.status}</p>}
            </div>
          </div>

          <ConfidentialNotice fields={['confidentialHqAddress']} />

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
              {mode === 'create' ? 'Create Organization' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmedSave}
        loading={submitting}
        title={mode === 'create' ? 'Confirm Organization Creation' : 'Confirm Organization Update'}
        message={
          mode === 'create'
            ? `Register "${values.displayName.trim()}" (${values.orgCode.trim()}) as a new ${values.orgType.trim().toUpperCase()} organization?`
            : `Save changes to "${values.displayName.trim()}"?`
        }
        confirmLabel={mode === 'create' ? 'Create Organization' : 'Save Changes'}
      />
    </>
  );
}
