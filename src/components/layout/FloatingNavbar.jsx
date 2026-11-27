import React, { useRef, useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import {
  LayoutDashboard,
  ScanSearch,
  Radar,
  EyeOff,
  ShieldCheck,
  Settings,
  Menu,
  X,
} from 'lucide-react';
import { usePrivacy } from '../../context/PrivacyContext';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

const NAV_ITEMS = [
  { to: '/', label: 'Command Center', icon: LayoutDashboard },
  { to: '/scanner', label: 'AI Scanner', icon: ScanSearch },
  { to: '/radar', label: 'Privacy Radar', icon: Radar },
  { to: '/redaction', label: 'Redaction Studio', icon: EyeOff },
  { to: '/vault', label: 'Security Vault', icon: ShieldCheck },
];

export function PrivacyShieldLogo({ className = 'h-9 w-9' }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="shieldCyanGrad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="55%" stopColor="#0891B2" />
          <stop offset="100%" stopColor="#22D3EE" />
        </linearGradient>
      </defs>
      <path
        d="M20 3.5L33 8.6V19.1C33 27.2 27.4 33.9 20 36.5C12.6 33.9 7 27.2 7 19.1V8.6L20 3.5Z"
        fill="url(#shieldCyanGrad)"
      />
      <path
        d="M20 6.5L30.2 10.5V19C30.2 25.5 25.8 30.9 20 33.2C14.2 30.9 9.8 25.5 9.8 19V10.5L20 6.5Z"
        stroke="rgba(224,242,254,0.6)"
        strokeWidth="1.2"
      />
      <rect x="14.5" y="18.2" width="11" height="8" rx="2.2" fill="#E0F2FE" />
      <path
        d="M16.8 18.2V15.6C16.8 13.8 18.2 12.4 20 12.4C21.8 12.4 23.2 13.8 23.2 15.6V18.2"
        stroke="#E0F2FE"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="20" cy="22.1" r="1.4" fill="#0891B2" />
    </svg>
  );
}

export default function FloatingNavbar() {
  const { settings } = usePrivacy();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef(null);
  const prefersReduced = usePrefersReducedMotion();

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
    { scope: navRef, dependencies: [prefersReduced] }
  );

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
    <header ref={navRef} className="sticky top-4 z-40 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
      <nav
        aria-label="Primary Navigation"
        className="glass-pill flex items-center justify-between gap-2 rounded-full px-3 py-2 sm:px-4"
      >
        {/* Brand + Live Security Indicator */}
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5 rounded-full pr-2 focus:outline-none focus:ring-2 focus:ring-cyan-400"
        >
          <PrivacyShieldLogo className="h-9 w-9 shrink-0 drop-shadow-[0_0_10px_rgba(34,211,238,0.35)]" />
          <div className="leading-tight">
            <span className="block text-xs font-extrabold tracking-[0.14em] text-ice-50 sm:text-sm">
              PRIVACY SHIELD AI
            </span>
            <span className="hidden items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-cyan-300/90 sm:flex">
              <span className="relative flex h-2 w-2 items-center justify-center">
                <span className="live-security-pulse absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-cyan-300" />
              </span>
              <span>Shield Active • Demo Mode</span>
            </span>
          </div>
        </Link>

        {/* Desktop Floating Pill Links */}
        <div className="hidden items-center gap-1 rounded-full border border-ice-200/10 bg-graphite-950/45 p-1 lg:flex">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-cyan-400 ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-400 to-sky-400 text-graphite-950 shadow-[0_0_20px_-4px_rgba(34,211,238,0.65)]'
                    : 'text-ink-secondary hover:bg-ice-200/10 hover:text-ice-50'
                }`
              }
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>

        {/* Settings Pill + Mobile Menu Toggle */}
        <div className="flex items-center gap-2">
          <NavLink
            to="/settings"
            aria-label="Workspace Settings"
            className={({ isActive }) =>
              `hidden items-center gap-2 rounded-full border py-1 pl-1.5 pr-3 text-left transition focus:outline-none focus:ring-2 focus:ring-cyan-400 sm:flex ${
                isActive
                  ? 'border-cyan-400/60 bg-cyan-400/15 text-ice-50'
                  : 'border-ice-200/15 bg-graphite-800/55 text-ink-secondary hover:border-cyan-400/35 hover:text-ice-50'
              }`
            }
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-sky-600 text-[11px] font-extrabold text-graphite-950">
              {initials}
            </span>
            <span className="hidden leading-tight xl:block">
              <span className="block text-xs font-bold text-ice-50">{settings.profile.name}</span>
              <span className="block text-[10px] font-medium text-cyan-300/80">Settings</span>
            </span>
            <Settings className="h-3.5 w-3.5 text-ice-300/80 xl:hidden" aria-hidden="true" />
          </NavLink>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ice-200/20 bg-graphite-800/60 text-ice-100 transition hover:border-cyan-400/50 hover:bg-graphite-700/70 focus:outline-none focus:ring-2 focus:ring-cyan-400 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile / Tablet Floating Drawer */}
      {mobileOpen && (
        <div className="glass-panel-strong mt-3 rounded-3xl p-3 lg:hidden">
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {[...NAV_ITEMS, { to: '/settings', label: 'Settings', icon: Settings }].map(
              ({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded-2xl px-3.5 py-2.5 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-cyan-400 ${
                      isActive
                        ? 'bg-gradient-to-r from-cyan-400 to-sky-400 text-graphite-950 shadow-cyanGlow'
                        : 'bg-graphite-800/45 text-ink-secondary hover:bg-ice-200/10 hover:text-ice-50'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </NavLink>
              )
            )}
          </div>
        </div>
      )}
    </header>
  );
}
