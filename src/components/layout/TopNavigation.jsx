import React, { useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Menu, Moon, ScanSearch, EyeOff, ShieldCheck, Sun } from 'lucide-react';
import { usePrivacy } from '../../context/PrivacyContext';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { ROUTE_GROUPS } from './AppSidebar';

export default function TopNavigation({ onOpenMobile }) {
  const location = useLocation();
  const { settings, toggleTheme } = usePrivacy();
  const topRef = useRef(null);
  const prefersReduced = usePrefersReducedMotion();
  const isLight = settings.theme === 'light';

  useGSAP(
    () => {
      if (prefersReduced) return;
      gsap.to('.live-security-pulse', {
        scale: 1.9,
        opacity: 0,
        duration: 1.8,
        repeat: -1,
        ease: 'power2.out',
      });
    },
    { scope: topRef, dependencies: [prefersReduced] }
  );

  const allRoutes = ROUTE_GROUPS.flatMap((g) => g.items);
  const activeRoute =
    allRoutes.find((r) => (r.to === '/' ? location.pathname === '/' : location.pathname.startsWith(r.to))) ||
    allRoutes[0];

  const initials =
    settings.profile.name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'PS';

  return (
    <header ref={topRef} className="sticky top-4 z-30 w-full">
      <div className="glass-pill flex items-center justify-between gap-3 rounded-full px-3.5 py-2 sm:px-5">
        {/* Left: Mobile Drawer Trigger + Telemetry Breadcrumb */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobile}
            aria-label="Open navigation menu"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-spatial-border bg-spatial-secondary text-spatial-text transition hover:border-spatial-cyan/50 focus:outline-none focus:ring-2 focus:ring-spatial-cyan lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-spatial-cyan">
                {activeRoute.code}
              </span>
              <span className="text-spatial-border">/</span>
              <span className="truncate text-xs font-bold text-spatial-text sm:text-sm">
                {activeRoute.label}
              </span>
            </div>
            <div className="hidden items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-spatial-muted sm:flex">
              <span className="relative flex h-2 w-2 items-center justify-center">
                <span className="live-security-pulse absolute inline-flex h-full w-full rounded-full bg-spatial-cyan opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-spatial-cyan" />
              </span>
              <span>Client-Only Engine • Memory-Only Session</span>
            </div>
          </div>
        </div>

        {/* Right: Quick Action Pills, Theme Toggle + Operator Avatar */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
            aria-pressed={isLight}
            title={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-spatial-border bg-spatial-secondary/85 text-spatial-text transition hover:border-spatial-cyan/55 hover:text-spatial-cyan focus:outline-none focus:ring-2 focus:ring-spatial-cyan"
          >
            {isLight ? (
              <Moon className="h-4 w-4 text-spatial-cyan" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4 text-spatial-warning" aria-hidden="true" />
            )}
          </button>

          <Link
            to="/scanner"
            className="hidden items-center gap-1.5 rounded-full bg-spatial-cyan px-3.5 py-1.5 text-xs font-bold text-spatial-onAccent shadow-cyanGlow transition hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-spatial-cyan sm:inline-flex"
          >
            <ScanSearch className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Scan</span>
          </Link>

          <Link
            to="/redaction"
            className="hidden items-center gap-1.5 rounded-full border border-spatial-border bg-spatial-secondary/85 px-3.5 py-1.5 text-xs font-semibold text-spatial-text transition hover:border-spatial-cyan/45 focus:outline-none focus:ring-2 focus:ring-spatial-cyan md:inline-flex"
          >
            <EyeOff className="h-3.5 w-3.5 text-spatial-cyan" aria-hidden="true" />
            <span>Redact</span>
          </Link>

          <Link
            to="/vault"
            className="hidden items-center gap-1.5 rounded-full border border-spatial-border bg-spatial-secondary/75 px-3 py-1.5 text-xs font-semibold text-ink-secondary transition hover:border-spatial-cyan/45 hover:text-spatial-text focus:outline-none focus:ring-2 focus:ring-spatial-cyan xl:inline-flex"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-spatial-safe" aria-hidden="true" />
            <span>Vault</span>
          </Link>

          <Link
            to="/settings"
            aria-label="Operator Profile & Settings"
            className="flex items-center gap-2 rounded-full border border-spatial-border bg-spatial-secondary/85 py-1 pl-1.5 pr-3 transition hover:border-spatial-cyan/45 focus:outline-none focus:ring-2 focus:ring-spatial-cyan"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-spatial-cyan to-spatial-blue text-[11px] font-extrabold text-spatial-onAccent">
              {initials}
            </span>
            <span className="hidden text-left leading-tight xl:block">
              <span className="block text-xs font-bold text-spatial-text">{settings.profile.name}</span>
              <span className="block font-mono text-[9px] uppercase tracking-wider text-spatial-muted">
                Session Op
              </span>
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}
