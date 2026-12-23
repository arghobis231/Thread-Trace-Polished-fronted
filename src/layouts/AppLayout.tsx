import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Activity,
  Award,
  Boxes,
  Building2,
  Factory,
  FileSpreadsheet,
  GitBranch,
  Handshake,
  LayoutDashboard,
  Leaf,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  QrCode,
  Settings,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ThemeToggle } from '../components/ThemeToggle';

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavGroup {
  heading: string;
  muted?: boolean;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    heading: 'Overview',
    items: [{ label: 'Dashboard', to: '/', icon: LayoutDashboard }],
  },
  {
    heading: 'Supply-Chain Registry',
    items: [
      { label: 'Organizations', to: '/organizations', icon: Building2 },
      { label: 'Facilities', to: '/facilities', icon: Factory },
      { label: 'Production Lines', to: '/production-lines', icon: Activity },
      { label: 'Supplier Relationships', to: '/supplier-relationships', icon: Handshake },
      { label: 'Production Lots', to: '/production-lots', icon: Boxes },
      { label: 'Traceability', to: '/traceability', icon: GitBranch },
    ],
  },
  {
    heading: 'Planned Modules',
    muted: true,
    items: [
      { label: 'Evidence & Certificates', to: '/evidence-certificates', icon: Award },
      { label: 'Environmental Footprint', to: '/environmental-footprint', icon: Leaf },
      { label: 'Digital Product Passports', to: '/digital-product-passports', icon: QrCode },
      { label: 'Factory Imports', to: '/factory-imports', icon: FileSpreadsheet },
    ],
  },
  {
    heading: 'System',
    items: [{ label: 'Settings', to: '/settings', icon: Settings }],
  },
];

const ALL_NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((group) => group.items);

export function AppLayout() {
  const { username, logout } = useAuth();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false);

  const currentNav =
    ALL_NAV_ITEMS.find((item) =>
      item.to === '/' ? location.pathname === '/' : location.pathname.startsWith(item.to)
    ) ?? ALL_NAV_ITEMS[0];

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleConfirmLogout = () => {
    setConfirmLogoutOpen(false);
    logout();
  };

  const renderSidebarLinks = (collapsed: boolean, onNavigate?: () => void) => (
    <nav
      aria-label="Primary navigation"
      className="sidebar-scroll flex-1 space-y-5 overflow-y-auto px-3 py-5"
    >
      {NAV_GROUPS.map((group) => (
        <div key={group.heading}>
          {!collapsed && (
            <p className="px-3 pb-1.5 text-[11px] font-medium tracking-wide text-[#A8B9A2]/80">
              {group.heading}
            </p>
          )}
          <div className="space-y-0.5">
            {group.items.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={onNavigate}
                  title={collapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    `group flex items-center rounded-lg py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C68C68] ${
                      collapsed ? 'justify-center px-2' : 'gap-2.5 px-3'
                    } ${
                      isActive
                        ? 'bg-[#183F35] text-[#F7F5EF] ring-1 ring-inset ring-[#A8B9A2]/30 dark:bg-[#24322B] dark:text-[#F0F1E9]'
                        : group.muted
                          ? 'text-[#B6C1B5]/80 hover:bg-[#183F35]/60 hover:text-[#F0F1E9] dark:hover:bg-[#24322B]/70'
                          : 'text-[#DCE3DA] hover:bg-[#183F35]/80 hover:text-[#F7F5EF] dark:hover:bg-[#24322B]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        className={`h-4 w-4 shrink-0 transition-colors ${
                          isActive
                            ? 'text-[#C68C68]'
                            : group.muted
                              ? 'text-[#A8B9A2]/65 group-hover:text-[#A8B9A2]'
                              : 'text-[#A8B9A2] group-hover:text-[#F7F5EF]'
                        }`}
                        aria-hidden="true"
                      />
                      {!collapsed && (
                        <span className="truncate whitespace-nowrap">{item.label}</span>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  const renderSidebarFooter = (collapsed: boolean, showSignOut = false) => (
    <div className="border-t border-[var(--tt-sidebar-border)] p-3.5">
      {collapsed ? (
        <div className="flex justify-center">
          <div
            title={username ?? 'Authenticated user'}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#A8B9A2]/30 bg-[#183F35] font-mono text-xs font-semibold text-[#F7F5EF] dark:bg-[#24322B]"
          >
            {(username || 'A').slice(0, 1).toUpperCase()}
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="min-w-0 text-xs">
            <p className="truncate font-semibold text-[#F0F1E9]">{username}</p>
            <p className="mt-0.5 truncate text-[11px] text-[#A8B9A2]">HTTP Basic Session</p>
          </div>
          {showSignOut && (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setConfirmLogoutOpen(true);
              }}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#A8B9A2]/30 bg-[#183F35] px-2.5 py-1.5 text-xs font-medium text-[#F0F1E9] transition-colors hover:bg-[#214F43] focus-visible:outline-2 focus-visible:outline-[#C68C68]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign out
            </button>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--tt-bg)] text-[var(--tt-text)]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 flex-col border-r border-[var(--tt-sidebar-border)] bg-[var(--tt-sidebar-bg)] text-[#F0F1E9] transition-[width] duration-200 lg:sticky lg:top-0 lg:flex lg:h-screen ${
          sidebarCollapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        <div
          className={`flex h-16 shrink-0 items-center border-b border-[var(--tt-sidebar-border)] ${
            sidebarCollapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          {!sidebarCollapsed && (
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#C68C68]/40 bg-[#183F35] text-[#F7F5EF] dark:bg-[#24322B]">
                <QrCode className="h-4 w-4 text-[#C68C68]" aria-hidden="true" />
              </div>
              <span className="font-display truncate whitespace-nowrap text-base font-bold tracking-tight text-[#F7F5EF]">
                ThreadTrace
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={() => setSidebarCollapsed((prev) => !prev)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#A8B9A2] transition-colors hover:bg-[#183F35] hover:text-[#F7F5EF] focus-visible:outline-2 focus-visible:outline-[#C68C68] dark:hover:bg-[#24322B]"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {renderSidebarLinks(sidebarCollapsed)}
        {renderSidebarFooter(sidebarCollapsed, false)}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="tt-animate-fade fixed inset-0 bg-[#102D27]/65 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />

          <aside className="tt-animate-drawer relative z-10 flex w-72 max-w-[85vw] flex-col border-r border-[var(--tt-sidebar-border)] bg-[var(--tt-sidebar-bg)] text-[#F0F1E9] shadow-2xl">
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-[var(--tt-sidebar-border)] px-5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#C68C68]/40 bg-[#183F35] dark:bg-[#24322B]">
                  <QrCode className="h-4 w-4 text-[#C68C68]" aria-hidden="true" />
                </div>
                <span className="font-display whitespace-nowrap text-base font-bold tracking-tight text-[#F7F5EF]">
                  ThreadTrace
                </span>
              </div>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-[#A8B9A2] transition-colors hover:bg-[#183F35] hover:text-[#F7F5EF] focus-visible:outline-2 focus-visible:outline-[#C68C68]"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {renderSidebarLinks(false, () => setMobileMenuOpen(false))}
            {renderSidebarFooter(false, true)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-[var(--tt-border)] bg-[var(--tt-header-bg)] px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--tt-border-strong)] bg-[var(--tt-surface)] text-[var(--tt-text-secondary)] shadow-[var(--tt-shadow-card)] transition-colors hover:bg-[var(--tt-surface-elevated)] hover:text-[var(--tt-text)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)] lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="hidden whitespace-nowrap font-medium text-[var(--tt-text-muted)] sm:inline">
                ThreadTrace
              </span>
              <span className="hidden text-[var(--tt-border-strong)] sm:inline" aria-hidden="true">
                /
              </span>
              <span className="truncate font-semibold text-[var(--tt-text)]">
                {currentNav.label}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
            <ThemeToggle />

            <div className="hidden items-center gap-2 border-l border-[var(--tt-border)] pl-3 text-xs text-[var(--tt-text-secondary)] sm:flex">
              <span>Signed in as</span>
              <span className="font-mono font-semibold text-[var(--tt-text)]">{username}</span>
            </div>

            <button
              type="button"
              onClick={() => setConfirmLogoutOpen(true)}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--tt-border-strong)] bg-[var(--tt-surface)] px-3 text-xs font-medium text-[var(--tt-text-secondary)] shadow-[var(--tt-shadow-card)] transition-colors hover:bg-[var(--tt-surface-elevated)] hover:text-[var(--tt-text)] focus-visible:outline-2 focus-visible:outline-[var(--tt-ring)]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Sign out</span>
              <span className="sr-only sm:hidden">Sign out</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div key={location.pathname} className="tt-animate-page">
            <Outlet />
          </div>
        </main>
      </div>

      <ConfirmDialog
        open={confirmLogoutOpen}
        onClose={() => setConfirmLogoutOpen(false)}
        onConfirm={handleConfirmLogout}
        title="Sign out of ThreadTrace"
        message="Signing out will clear your in-memory session credentials and return you to the login screen."
        confirmLabel="Sign out"
      />
    </div>
  );
}
