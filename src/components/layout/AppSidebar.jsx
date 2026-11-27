import React, { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ScanSearch,
  Radar,
  FileCheck2,
  BarChart3,
  EyeOff,
  ShieldCheck,
  History,
  Settings,
  ChevronsLeft,
  ChevronsRight,
  X,
  Cpu,
} from 'lucide-react';
import { usePrivacy } from '../../context/PrivacyContext';

export const ROUTE_GROUPS = [
  {
    title: 'Intelligence',
    items: [
      { to: '/', label: 'Command Center', code: 'CMD-01', icon: LayoutDashboard },
      { to: '/scanner', label: 'AI Scanner', code: 'SCN-02', icon: ScanSearch },
      { to: '/radar', label: 'Privacy Radar', code: 'RDR-03', icon: Radar },
      { to: '/results', label: 'Scan Results', code: 'RES-04', icon: FileCheck2 },
      { to: '/analytics', label: 'Analytics', code: 'ANL-05', icon: BarChart3 },
    ],
  },
  {
    title: 'Protection & Vault',
    items: [
      { to: '/redaction', label: 'Redaction Studio', code: 'RDC-06', icon: EyeOff },
      { to: '/vault', label: 'Security Vault', code: 'VLT-07', icon: ShieldCheck },
      { to: '/history', label: 'Scan History', code: 'HIS-08', icon: History },
      { to: '/settings', label: 'Settings', code: 'CFG-09', icon: Settings },
    ],
  },
];

export function PrivacyShieldEmblem({ className = 'h-9 w-9' }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="spatialShieldGrad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0B1218" />
          <stop offset="55%" stopColor="#488097" />
          <stop offset="100%" stopColor="#55D6E8" />
        </linearGradient>
      </defs>
      <path
        d="M20 3.5L33 8.6V19.1C33 27.2 27.4 33.9 20 36.5C12.6 33.9 7 27.2 7 19.1V8.6L20 3.5Z"
        fill="url(#spatialShieldGrad)"
      />
      <path
        d="M20 6.5L30.2 10.5V19C30.2 25.5 25.8 30.9 20 33.2C14.2 30.9 9.8 25.5 9.8 19V10.5L20 6.5Z"
        stroke="rgba(230,240,244,0.45)"
        strokeWidth="1.2"
      />
      <circle cx="20" cy="19.5" r="5.5" stroke="#E6F0F4" strokeWidth="1.6" />
      <circle cx="20" cy="19.5" r="2" fill="#55D6E8" />
    </svg>
  );
}

export default function AppSidebar({
  collapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
}) {
  const { metrics } = usePrivacy();

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onCloseMobile?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen, onCloseMobile]);

  const sidebarContent = (isMobileDrawer = false) => (
    <div className="flex h-full flex-col justify-between gap-4 p-3.5">
      <div className="space-y-5">
        {/* Brand Header */}
        <div className="flex items-center justify-between gap-2 px-1">
          <NavLink
            to="/"
            onClick={() => isMobileDrawer && onCloseMobile?.()}
            className="flex min-w-0 items-center gap-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-spatial-cyan"
          >
            <PrivacyShieldEmblem className="h-9 w-9 shrink-0 drop-shadow-[0_0_12px_rgba(85,214,232,0.35)]" />
            {(!collapsed || isMobileDrawer) && (
              <div className="min-w-0">
                <span className="block truncate text-xs font-extrabold tracking-[0.14em] text-spatial-text">
                  PRIVACY SHIELD
                </span>
                <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-spatial-cyan">
                  SPATIAL AI // v2
                </span>
              </div>
            )}
          </NavLink>

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation drawer"
              className="rounded-xl border border-spatial-border bg-spatial-secondary p-1.5 text-spatial-muted transition hover:border-spatial-cyan/40 hover:text-spatial-text focus:outline-none focus:ring-2 focus:ring-spatial-cyan"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden rounded-xl border border-spatial-border bg-spatial-secondary/80 p-1.5 text-spatial-muted transition hover:border-spatial-cyan/40 hover:text-spatial-text focus:outline-none focus:ring-2 focus:ring-spatial-cyan lg:inline-flex"
            >
              {collapsed ? (
                <ChevronsRight className="h-4 w-4" />
              ) : (
                <ChevronsLeft className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        {/* Navigation Groups */}
        <nav aria-label="Workspace Sections" className="space-y-4">
          {ROUTE_GROUPS.map((group) => (
            <div key={group.title} className="space-y-1">
              {(!collapsed || isMobileDrawer) && (
                <p className="px-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-spatial-muted">
                  {group.title}
                </p>
              )}
              <div className="space-y-1">
                {group.items.map(({ to, label, code, icon: Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={to === '/'}
                    title={collapsed && !isMobileDrawer ? label : undefined}
                    onClick={() => isMobileDrawer && onCloseMobile?.()}
                    className={({ isActive }) =>
                      `group flex items-center justify-between gap-2.5 rounded-2xl border px-3 py-2.5 text-xs font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-spatial-cyan ${
                        isActive
                          ? 'border-spatial-cyan/45 bg-spatial-cyan/15 text-spatial-text shadow-cyanGlow'
                          : 'border-transparent text-ink-secondary hover:border-spatial-border hover:bg-spatial-panel/70 hover:text-spatial-text'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span className="flex min-w-0 items-center gap-2.5">
                          <Icon
                            className={`h-4 w-4 shrink-0 ${
                              isActive ? 'text-spatial-cyan' : 'text-spatial-muted group-hover:text-spatial-cyan'
                            }`}
                            aria-hidden="true"
                          />
                          {(!collapsed || isMobileDrawer) && (
                            <span className="truncate">{label}</span>
                          )}
                        </span>
                        {(!collapsed || isMobileDrawer) && (
                          <span
                            className={`font-mono text-[9px] tracking-wider ${
                              isActive ? 'text-spatial-cyan' : 'text-spatial-muted/70'
                            }`}
                          >
                            {code}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Ephemeral Memory Telemetry Footer */}
      {(!collapsed || isMobileDrawer) && (
        <div className="glass-panel-subtle rounded-2xl p-3">
          <div className="flex items-center gap-2">
            <Cpu className="h-3.5 w-3.5 text-spatial-cyan" aria-hidden="true" />
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-spatial-text">
              Ephemeral Memory
            </span>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-spatial-muted">
            {metrics.totalDocuments} session scan{metrics.totalDocuments === 1 ? '' : 's'} •{' '}
            {metrics.totalPiiDetected} PII flags
          </p>
          <p className="mt-1 font-mono text-[9px] uppercase tracking-wider text-spatial-cyan/80">
            Zero Persistent Storage
          </p>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        className={`hidden shrink-0 transition-all duration-300 lg:block ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        <div className="glass-panel-strong sticky top-4 h-[calc(100vh-2rem)] overflow-y-auto rounded-3xl">
          {sidebarContent(false)}
        </div>
      </aside>

      {/* Mobile / Tablet Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-spatial-bg/80 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="glass-panel-strong relative z-10 h-full w-72 max-w-[85vw] overflow-y-auto border-r border-spatial-border">
            {sidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
