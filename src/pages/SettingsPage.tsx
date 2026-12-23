import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Lock,
  LogOut,
  Monitor,
  Moon,
  RefreshCw,
  ShieldAlert,
  Sun,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useTheme, type ThemePreference } from '../context/ThemeContext';
import { PageHeader } from '../components/PageHeader';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { DEMO_DEFAULTS } from '../utils/demoDefaults';

const THEME_OPTIONS: {
  value: ThemePreference;
  label: string;
  description: string;
  icon: typeof Sun;
}[] = [
  {
    value: 'light',
    label: 'Light Ivory',
    description: 'Warm ivory canvas with deep forest accents',
    icon: Sun,
  },
  {
    value: 'dark',
    label: 'Dark Forest',
    description: 'Low-glare forest slate with muted sage',
    icon: Moon,
  },
  {
    value: 'system',
    label: 'Match System',
    description: 'Follows your OS light or dark preference',
    icon: Monitor,
  },
];

export function SettingsPage() {
  const { username, logout, verifyConnection } = useAuth();
  const toast = useToast();
  const { preference, theme, setThemePreference } = useTheme();

  const [checking, setChecking] = useState(false);
  const [connectionResult, setConnectionResult] = useState<{
    ok: boolean;
    status: number;
    message: string;
  } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false);

  const handleTestConnection = async () => {
    setChecking(true);
    const result = await verifyConnection();
    setConnectionResult(result);
    setChecking(false);
  };

  const handleCopy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(label);
      toast.info('Copied to clipboard', `${label} copied.`);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast.error('Copy failed', 'Clipboard access is unavailable in this browser context.');
    }
  };

  const workspaceReferences = [
    {
      label: 'Brand Workspace ID',
      sublabel: 'Primary brand organization scope',
      value: DEMO_DEFAULTS.brandId,
    },
    {
      label: 'Default Supplier ID',
      sublabel: 'Default supplier organization reference',
      value: DEMO_DEFAULTS.supplierOrgId,
    },
    {
      label: 'Default Facility ID',
      sublabel: 'Default manufacturing facility reference',
      value: DEMO_DEFAULTS.facilityId,
    },
    {
      label: 'Default Product Style ID',
      sublabel: 'Default garment product style reference',
      value: DEMO_DEFAULTS.productStyleId,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Appearance preferences, active session security, service connectivity verification, and workspace reference identifiers."
        breadcrumbs={[{ label: 'Dashboard', to: '/' }, { label: 'Settings' }]}
      />

      {/* Appearance & Theme Preference */}
      <section className="rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] p-6 shadow-[var(--tt-shadow-card)]">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-[var(--tt-text)]">
              Appearance &amp; Theme
            </h2>
            <p className="mt-1 text-sm text-[var(--tt-text-secondary)]">
              Choose between the Textile Editorial Light Ivory theme and Dark Forest theme. Saved
              automatically in local browser storage.
            </p>
          </div>
          <span className="font-mono text-xs text-[var(--tt-text-muted)]">
            Active: {theme === 'dark' ? 'Dark Forest' : 'Light Ivory'}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {THEME_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const selected = preference === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setThemePreference(opt.value)}
                aria-pressed={selected}
                className={`flex items-start gap-3 rounded-lg border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)] ${
                  selected
                    ? 'border-[var(--tt-accent)] bg-[var(--tt-accent-soft)]'
                    : 'border-[var(--tt-border)] bg-[var(--tt-surface-warm)] hover:border-[var(--tt-border-strong)]'
                }`}
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md border ${
                    selected
                      ? 'border-[var(--tt-accent)] bg-[var(--tt-surface)] text-[var(--tt-accent)]'
                      : 'border-[var(--tt-border)] bg-[var(--tt-surface)] text-[var(--tt-text-muted)]'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[var(--tt-text)]">{opt.label}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[var(--tt-text-muted)]">
                    {opt.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Session & Authentication */}
        <section className="flex flex-col justify-between rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] p-6 shadow-[var(--tt-shadow-card)]">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-[var(--tt-text)]">Active Session</h2>
                <p className="mt-1 text-sm text-[var(--tt-text-secondary)]">
                  Authenticated operator session using HTTP Basic credentials.
                </p>
              </div>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--tt-border)] bg-[var(--tt-surface-warm)] text-[var(--tt-text-muted)]">
                <Lock className="h-4 w-4" aria-hidden="true" />
              </div>
            </div>

            <dl className="mt-5 space-y-3 border-t border-[var(--tt-border)] pt-4 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[var(--tt-text-muted)]">Authenticated User</dt>
                <dd className="font-mono font-medium text-[var(--tt-text)]">{username}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[var(--tt-text-muted)]">Credential Storage</dt>
                <dd className="text-right text-[var(--tt-text-secondary)]">
                  In-memory only (cleared on refresh/sign-out)
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[var(--tt-text-muted)]">API Route</dt>
                <dd className="font-mono text-xs text-[var(--tt-text-secondary)]">/api</dd>
              </div>
            </dl>
          </div>

          <div className="mt-6 border-t border-[var(--tt-border)] pt-4">
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleTestConnection}
                disabled={checking}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--tt-border-strong)] bg-[var(--tt-surface)] px-3.5 py-2 text-sm font-medium text-[var(--tt-text-secondary)] transition-colors hover:bg-[var(--tt-surface-elevated)] hover:text-[var(--tt-text)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)] disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-4 w-4 text-[var(--tt-text-muted)] ${checking ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                {checking ? 'Checking Connection…' : 'Verify Connection'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmLogoutOpen(true)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[var(--tt-accent)] px-3.5 py-2 text-sm font-semibold text-[var(--tt-accent-fg)] transition-colors hover:bg-[var(--tt-accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tt-ring)]"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign out
              </button>
            </div>

            {connectionResult && (
              <div
                className={`mt-4 flex items-start gap-2.5 rounded-lg border p-3.5 text-xs ${
                  connectionResult.ok
                    ? 'border-[#C4D6C8] bg-[#EAF2EC] text-[#183F35] dark:border-[#3D5D4C] dark:bg-[#1F382C] dark:text-[#BDD4C2]'
                    : 'border-[#E6C2C0] bg-[#FBECEB] text-[#7F2925] dark:border-[#623C3B] dark:bg-[#3A2222] dark:text-[#F5C6C3]'
                }`}
              >
                {connectionResult.ok ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <div>
                  <p className="font-semibold">
                    {connectionResult.ok
                      ? `Service Reachable (HTTP ${connectionResult.status})`
                      : `Connection Check Failed${connectionResult.status ? ` (HTTP ${connectionResult.status})` : ''}`}
                  </p>
                  <p className="mt-0.5 leading-relaxed">{connectionResult.message}</p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Confidentiality Policy */}
        <section className="rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] p-6 shadow-[var(--tt-shadow-card)]">
          <h2 className="text-base font-semibold text-[var(--tt-text)]">
            Confidentiality Controls
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-[var(--tt-text-secondary)]">
            In compliance with ThreadTrace data-protection requirements, the following confidential
            fields are never displayed, collected in standard forms, or logged by the frontend:
          </p>
          <ul className="mt-4 grid grid-cols-1 gap-2 border-t border-[var(--tt-border)] pt-4 font-mono text-xs text-[var(--tt-text-secondary)] sm:grid-cols-2">
            <li className="rounded-md border border-[var(--tt-border)] bg-[var(--tt-surface-warm)] px-2.5 py-1.5">
              confidentialHqAddress
            </li>
            <li className="rounded-md border border-[var(--tt-border)] bg-[var(--tt-surface-warm)] px-2.5 py-1.5">
              confidentialExactAddress
            </li>
            <li className="rounded-md border border-[var(--tt-border)] bg-[var(--tt-surface-warm)] px-2.5 py-1.5">
              confidentialWorkerCount
            </li>
            <li className="rounded-md border border-[var(--tt-border)] bg-[var(--tt-surface-warm)] px-2.5 py-1.5">
              confidentialContractRef
            </li>
            <li className="rounded-md border border-[var(--tt-border)] bg-[var(--tt-surface-warm)] px-2.5 py-1.5">
              confidentialDefaultUnitPrice
            </li>
            <li className="rounded-md border border-[var(--tt-border)] bg-[var(--tt-surface-warm)] px-2.5 py-1.5">
              confidentialCurrency
            </li>
            <li className="rounded-md border border-[var(--tt-border)] bg-[var(--tt-surface-warm)] px-2.5 py-1.5">
              confidentialUnitPrice
            </li>
          </ul>
          <p className="mt-4 text-xs leading-relaxed text-[var(--tt-text-muted)]">
            Note: Frontend concealment works alongside server-side DTO filtering and access controls.
            If an operation requires a restricted commercial field, the limitation is surfaced
            directly rather than fabricating values.
          </p>
        </section>
      </div>

      {/* Default Workspace Reference Identifiers */}
      <section className="rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] p-6 shadow-[var(--tt-shadow-card)]">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-[var(--tt-text)]">
              Default Workspace Reference Identifiers
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--tt-text-muted)]">
              Standard organization, facility, and product style UUID references used as default
              workspace scopes across registry queries and forms.
            </p>
          </div>
        </div>

        <div className="mt-4 divide-y divide-[var(--tt-border)] border-t border-[var(--tt-border)]">
          {workspaceReferences.map((row) => (
            <div
              key={row.label}
              className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center"
            >
              <div>
                <p className="text-sm font-medium text-[var(--tt-text)]">{row.label}</p>
                <p className="text-xs text-[var(--tt-text-muted)]">{row.sublabel}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <code className="break-all rounded-md border border-[var(--tt-border)] bg-[var(--tt-surface-warm)] px-2.5 py-1 font-mono text-xs text-[var(--tt-text-secondary)]">
                  {row.value}
                </code>
                <button
                  type="button"
                  onClick={() => handleCopy(row.label, row.value)}
                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-[var(--tt-border-strong)] bg-[var(--tt-surface)] px-2.5 py-1 text-xs font-medium text-[var(--tt-text-secondary)] transition-colors hover:bg-[var(--tt-surface-elevated)] hover:text-[var(--tt-text)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
                >
                  {copiedId === row.label ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[var(--tt-sage-text)]" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy
                        className="h-3.5 w-3.5 text-[var(--tt-text-muted)]"
                        aria-hidden="true"
                      />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <ConfirmDialog
        open={confirmLogoutOpen}
        onClose={() => setConfirmLogoutOpen(false)}
        onConfirm={() => {
          setConfirmLogoutOpen(false);
          logout();
        }}
        title="Sign out of ThreadTrace"
        message="Signing out will clear your in-memory credentials and return you to the login screen."
        confirmLabel="Sign out"
      />
    </div>
  );
}
