import React, { useState } from 'react';
import {
  AlertCircle,
  Boxes,
  Building2,
  Eye,
  EyeOff,
  GitBranch,
  Lock,
  QrCode,
} from 'lucide-react';
import { ApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { ThemeToggle } from '../components/ThemeToggle';
import { DEMO_DEFAULTS } from '../utils/demoDefaults';
import heroLoomImg from '../assets/images/textile_hero_loom_1797319899896.jpg';

export function LoginPage() {
  const { login, sessionNotice, clearSessionNotice } = useAuth();
  const [username, setUsername] = useState<string>(DEMO_DEFAULTS.defaultUsername);
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearSessionNotice();
    setErrorMsg(null);

    if (!username.trim()) {
      setErrorMsg('Please enter a username.');
      return;
    }
    if (!password) {
      setErrorMsg('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      await login(username, password);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 401) {
          setErrorMsg('Invalid username or password (HTTP 401). Please try again.');
        } else if (err.status === 403) {
          setErrorMsg(
            'Access denied (HTTP 403). Your account is not authorized to access ThreadTrace.'
          );
        } else {
          setErrorMsg(err.message);
        }
      } else if (err instanceof Error) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg('Unable to sign in. Please verify your service connection and try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-[var(--tt-bg)] lg:grid-cols-12">
      {/* Left Editorial Brand & Textile Provenance Panel (Desktop) */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#102D27] p-10 text-[#F0F1E9] lg:col-span-5 lg:flex xl:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(168,185,162,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(168,185,162,0.16) 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#2A594B] bg-[#183F35] text-[#C68C68]">
              <QrCode className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="font-display block text-lg font-bold tracking-tight text-[#F7F5EF]">
                ThreadTrace
              </span>
              <span className="block text-xs text-[#A8B9A2]">
                Garment Supply-Chain Traceability
              </span>
            </div>
          </div>

          <div className="mt-9 max-w-md">
            <p className="text-xs font-semibold tracking-wider text-[#C68C68] uppercase">
              Digital Product Passports in the Supply Chain
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold leading-tight tracking-tight text-[#F7F5EF]">
              Verifiable garment provenance from raw yarn to finished lot.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#C7D3C4]">
              Connect textile mills, manufacturing facilities, production lines, lot balances, and
              hash-chained process events inside a privacy-first audit registry.
            </p>
          </div>

          {/* Editorial Atelier Reference Card */}
          <figure className="mt-7 overflow-hidden rounded-xl border border-[#244E42] bg-[#183F35]">
            <div className="relative aspect-16/9 w-full overflow-hidden bg-[#183F35]">
              <img
                src={heroLoomImg}
                alt="Organic cotton yarn cones and woven linen fabric bolts arranged in a textile mill"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover opacity-90"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#102D27]/90 via-[#102D27]/20 to-transparent"
              />
              <figcaption className="absolute inset-x-0 bottom-0 p-4">
                <p className="text-xs font-medium text-[#F7F5EF]">
                  Physical textile runs anchored to structured digital lot records.
                </p>
              </figcaption>
            </div>
          </figure>

          <div className="mt-7 space-y-3.5 border-t border-[#20493E] pt-6">
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#285649] bg-[#183F35] text-[#A8B9A2]">
                <Building2 className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-medium text-[#F7F5EF]">Party &amp; Facility Registry</p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#A8B9A2]">
                  Track brands, suppliers, mills, facilities, production lines, and tier links.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#285649] bg-[#183F35] text-[#A8B9A2]">
                <Boxes className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-medium text-[#F7F5EF]">Lot &amp; Mass-Balance Accounting</p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#A8B9A2]">
                  Inspect material, intermediate, and garment lots with mass and piece balances.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#285649] bg-[#183F35] text-[#C68C68]">
                <GitBranch className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-medium text-[#F7F5EF]">Hash-Chained Traceability</p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#A8B9A2]">
                  Record process transformation events backed by SHA-256 event chaining.
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="relative z-10 mt-8 border-t border-[#20493E] pt-5 text-xs leading-relaxed text-[#9DB098]">
          Confidential commercial pricing, contract references, and exact facility coordinates are
          never collected or displayed in standard registry views.
        </p>
      </aside>

      {/* Right Sign-In Form */}
      <main className="flex flex-col justify-between px-4 py-6 sm:px-8 lg:col-span-7 lg:px-12 lg:py-8">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#102D27] text-[#C68C68]">
              <QrCode className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <span className="font-display block text-base font-bold tracking-tight text-[var(--tt-text)]">
                ThreadTrace
              </span>
              <span className="block text-[11px] text-[var(--tt-text-muted)]">
                Supply-Chain Traceability
              </span>
            </div>
          </div>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </div>

        <div className="mx-auto my-auto w-full max-w-md py-8">
          <div className="rounded-xl border border-[var(--tt-border)] bg-[var(--tt-surface)] p-6 shadow-[var(--tt-shadow-card)] sm:p-8">
            <p className="text-xs font-semibold tracking-wider text-[var(--tt-copper-text)] uppercase">
              Operator Authentication
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[var(--tt-text)]">
              Sign in to your workspace
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--tt-text-secondary)]">
              Enter your authorized operator credentials to access the ThreadTrace registry.
            </p>

            {(errorMsg || sessionNotice) && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-lg border border-[#E6C2C0] bg-[#FBECEB] p-3.5 text-sm text-[#7F2925] dark:border-[#623C3B] dark:bg-[#3A2222] dark:text-[#F5C6C3]"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#8B2D29] dark:text-[#EEA8A4]"
                  aria-hidden="true"
                />
                <p>{errorMsg || sessionNotice}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <label
                  htmlFor="username"
                  className="block text-sm font-medium text-[var(--tt-text-secondary)]"
                >
                  Username
                </label>
                <input
                  id="username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={submitting}
                  placeholder="auditor"
                  className="mt-1.5 block w-full rounded-lg border border-[var(--tt-input-border)] bg-[var(--tt-input-bg)] px-3.5 py-2.5 text-sm text-[var(--tt-text)] placeholder:text-[var(--tt-text-muted)] focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/20 disabled:opacity-60"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-[var(--tt-text-secondary)]"
                >
                  Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={submitting}
                    placeholder="Enter password"
                    className="block w-full rounded-lg border border-[var(--tt-input-border)] bg-[var(--tt-input-bg)] py-2.5 pl-3.5 pr-10 text-sm text-[var(--tt-text)] placeholder:text-[var(--tt-text-muted)] focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/20 disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 flex items-center rounded-r-lg px-3 text-[var(--tt-text-muted)] transition-colors hover:text-[var(--tt-text)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--tt-accent)] px-4 py-2.5 text-sm font-semibold text-[var(--tt-accent-fg)] transition-colors hover:bg-[var(--tt-accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tt-ring)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                {submitting ? 'Signing in…' : 'Sign in'}
              </button>
            </form>

            <div className="mt-6 border-t border-[var(--tt-border)] pt-4">
              <div className="flex items-start gap-2.5 text-xs leading-relaxed text-[var(--tt-text-muted)]">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <p>
                  Sessions use HTTP Basic Authentication with in-memory credential handling only;
                  credentials are never persisted to browser storage.
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-[var(--tt-text-muted)] lg:text-left">
          ThreadTrace · Garment Supply-Chain Traceability &amp; Digital Product Passports
        </p>
      </main>
    </div>
  );
}
