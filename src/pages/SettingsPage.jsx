import React, { useState } from 'react';
import {
  Bell,
  Check,
  Palette,
  RotateCcw,
  Shield,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { usePrivacy } from '../context/PrivacyContext';
import { PII_CATEGORIES } from '../data/mockPrivacyData';
import GlassPanel from '../components/ui/GlassPanel';
import SectionHeader from '../components/ui/SectionHeader';
import ConfirmationDialog from '../components/ui/ConfirmationDialog';

export default function SettingsPage() {
  const { settings, updateSettings, resetDemoData, purgeSessionMemory, addToast } = usePrivacy();
  const [confirmAction, setConfirmAction] = useState(null); // 'reset' | 'wipe' | null

  const initials =
    settings.profile.name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'PS';

  const handleProfileChange = (field, value) => {
    updateSettings((prev) => ({
      ...prev,
      profile: { ...prev.profile, [field]: value },
    }));
  };

  const toggleCategory = (categoryId) => {
    updateSettings((prev) => ({
      ...prev,
      enabledCategories: {
        ...prev.enabledCategories,
        [categoryId]: !prev.enabledCategories[categoryId],
      },
    }));
    addToast({
      title: 'Detection Category Updated',
      message: 'Scanner rules updated in volatile session memory.',
      type: 'info',
    });
  };

  const toggleNotification = (key) => {
    updateSettings((prev) => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: !prev.notifications[key],
      },
    }));
  };

  const handleThemeSwitch = (theme) => {
    updateSettings({ theme });
    const themeNames = {
      light: 'Light Mode (Clean Arctic)',
      ice: 'Deep Ice Navy',
      graphite: 'Dark Mode (Obsidian Command)',
    };
    addToast({
      title: 'Spatial Atmosphere Updated',
      message: `Switched command canvas to ${themeNames[theme] || themeNames.graphite}.`,
      type: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Workspace Controls • Ephemeral Memory Session"
        title="Settings & Privacy Controls"
        description="Configure session-only operator profile, spatial backdrop tone, default redaction token style, active detectors, and memory purges."
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Session Profile Card */}
        <GlassPanel className="spatial-enter space-y-4 lg:col-span-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-spatial-cyan/40 bg-spatial-cyan/15 font-mono text-sm font-extrabold text-spatial-cyan shadow-cyanGlow">
              {initials}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-spatial-text">Session Operator</h2>
                <span className="rounded-full border border-spatial-cyan/35 bg-spatial-cyan/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-spatial-cyan">
                  Memory Only
                </span>
              </div>
              <p className="text-xs text-spatial-muted">
                Cleared automatically on reload or Wipe Memory
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              { id: 'profile-name', field: 'name', label: 'Display Name', type: 'text' },
              { id: 'profile-role', field: 'role', label: 'Role Title', type: 'text' },
              { id: 'profile-org', field: 'organization', label: 'Organization', type: 'text' },
              { id: 'profile-email', field: 'email', label: 'Session Email', type: 'email' },
            ].map((input) => (
              <div key={input.id}>
                <label
                  htmlFor={input.id}
                  className="mb-1 block text-xs font-semibold text-spatial-muted"
                >
                  {input.label}
                </label>
                <input
                  id={input.id}
                  type={input.type}
                  value={settings.profile[input.field]}
                  onChange={(e) => handleProfileChange(input.field, e.target.value)}
                  className="w-full rounded-xl border border-spatial-border bg-spatial-bg px-3.5 py-2 text-xs font-semibold text-spatial-text focus:border-spatial-cyan focus:outline-none focus:ring-2 focus:ring-spatial-cyan/40"
                />
              </div>
            ))}
          </div>
        </GlassPanel>

        {/* Atmosphere & Redaction Style */}
        <GlassPanel className="spatial-enter space-y-5 lg:col-span-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-spatial-cyan" aria-hidden="true" />
              <h2 className="text-base font-bold text-spatial-text">Spatial Atmosphere</h2>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => handleThemeSwitch('graphite')}
                className={`flex items-center justify-between rounded-2xl border p-3.5 text-left transition focus:outline-none focus:ring-2 focus:ring-spatial-cyan ${
                  settings.theme !== 'ice' && settings.theme !== 'light'
                    ? 'border-spatial-cyan bg-spatial-cyan/15 text-spatial-text'
                    : 'border-spatial-border bg-spatial-bg/70 text-spatial-muted hover:text-spatial-text'
                }`}
              >
                <div>
                  <p className="text-xs font-bold">Obsidian Dark</p>
                  <p className="text-[11px] opacity-80">Deep obsidian &amp; cyan</p>
                </div>
                {settings.theme !== 'ice' && settings.theme !== 'light' && (
                  <Check className="h-4 w-4 text-spatial-cyan" />
                )}
              </button>

              <button
                type="button"
                onClick={() => handleThemeSwitch('ice')}
                className={`flex items-center justify-between rounded-2xl border p-3.5 text-left transition focus:outline-none focus:ring-2 focus:ring-spatial-cyan ${
                  settings.theme === 'ice'
                    ? 'border-spatial-cyan bg-spatial-cyan/15 text-spatial-text'
                    : 'border-spatial-border bg-spatial-bg/70 text-spatial-muted hover:text-spatial-text'
                }`}
              >
                <div>
                  <p className="text-xs font-bold">Deep Ice Navy</p>
                  <p className="text-[11px] opacity-80">Arctic dark glass</p>
                </div>
                {settings.theme === 'ice' && <Check className="h-4 w-4 text-spatial-cyan" />}
              </button>

              <button
                type="button"
                onClick={() => handleThemeSwitch('light')}
                className={`flex items-center justify-between rounded-2xl border p-3.5 text-left transition focus:outline-none focus:ring-2 focus:ring-spatial-cyan ${
                  settings.theme === 'light'
                    ? 'border-spatial-cyan bg-spatial-cyan/15 text-spatial-text'
                    : 'border-spatial-border bg-spatial-bg/70 text-spatial-muted hover:text-spatial-text'
                }`}
              >
                <div>
                  <p className="text-xs font-bold">Clean Light</p>
                  <p className="text-[11px] opacity-80">Off-white &amp; navy frost</p>
                </div>
                {settings.theme === 'light' && <Check className="h-4 w-4 text-spatial-cyan" />}
              </button>
            </div>
          </div>

          <div className="space-y-3 border-t border-spatial-border/70 pt-4">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-spatial-cyan" aria-hidden="true" />
              <h2 className="text-base font-bold text-spatial-text">Default Redaction Token</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'bracketed', label: 'Readable ([NAME REDACTED])' },
                { id: 'masked', label: 'Bullet Mask (••••••)' },
                { id: 'hashed', label: 'Tokenized ([SHIELD-TOKEN])' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateSettings({ redactionStyle: opt.id })}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-spatial-cyan ${
                    settings.redactionStyle === opt.id
                      ? 'border-spatial-cyan bg-spatial-cyan text-spatial-onAccent'
                      : 'border-spatial-border bg-spatial-bg text-spatial-muted hover:text-spatial-text'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </GlassPanel>

        {/* Active 8 PII Detectors */}
        <GlassPanel className="spatial-enter space-y-4 lg:col-span-7">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-spatial-cyan" aria-hidden="true" />
            <h2 className="text-base font-bold text-spatial-text">
              Active PII Detector Rules (8 Categories)
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {PII_CATEGORIES.map((cat) => {
              const enabled = settings.enabledCategories[cat.id] !== false;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  onClick={() => toggleCategory(cat.id)}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition ${
                    enabled
                      ? 'border-spatial-cyan/45 bg-spatial-cyan/10 text-spatial-text'
                      : 'border-spatial-border bg-spatial-bg/60 text-spatial-muted opacity-70'
                  }`}
                >
                  <div>
                    <p className="text-xs font-bold">{cat.label}</p>
                    <p className="font-mono text-[10px] opacity-80">{cat.severity} Severity</p>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                      enabled
                        ? 'bg-spatial-cyan text-spatial-onAccent'
                        : 'bg-spatial-elevated text-spatial-muted'
                    }`}
                  >
                    {enabled ? 'ON' : 'OFF'}
                  </span>
                </button>
              );
            })}
          </div>
        </GlassPanel>

        {/* Alerts & Memory Controls */}
        <GlassPanel variant="strong" hud className="spatial-enter space-y-4 lg:col-span-5">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-spatial-cyan" aria-hidden="true" />
            <h2 className="text-base font-bold text-spatial-text">
              Alerts &amp; Zero-Persistence Reset
            </h2>
          </div>

          <div className="space-y-2.5">
            {[
              {
                key: 'highRiskAlerts',
                title: 'High-Risk Toast Warnings',
                desc: 'Warn immediately when scans flag high-severity PII',
              },
              {
                key: 'exportConfirmations',
                title: 'Export Confirmation Toasts',
                desc: 'Notify when sanitized TXT files download cleanly',
              },
            ].map((item) => {
              const checked = settings.notifications?.[item.key] !== false;
              return (
                <button
                  key={item.key}
                  type="button"
                  role="switch"
                  aria-checked={checked}
                  onClick={() => toggleNotification(item.key)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl border border-spatial-border bg-spatial-bg/80 px-3.5 py-2.5 text-left transition hover:border-spatial-cyan/45"
                >
                  <div>
                    <p className="text-xs font-bold text-spatial-text">{item.title}</p>
                    <p className="text-[11px] text-spatial-muted">{item.desc}</p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                      checked
                        ? 'bg-spatial-safe/20 text-spatial-safe'
                        : 'bg-spatial-elevated text-spatial-muted'
                    }`}
                  >
                    {checked ? 'ON' : 'OFF'}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="space-y-2 border-t border-spatial-border/70 pt-3">
            <p className="text-xs text-spatial-muted">
              Privacy Guarantee: Nothing in Privacy Shield AI is written to disk, cookies, or external servers.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setConfirmAction('reset')}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-spatial-border bg-spatial-elevated px-3.5 py-2 text-xs font-semibold text-spatial-text hover:border-spatial-cyan/50 hover:text-spatial-cyan"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Restore Demo Samples</span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmAction('wipe')}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-spatial-danger/45 bg-spatial-danger/10 px-3.5 py-2 text-xs font-semibold text-spatial-danger hover:bg-spatial-danger/20"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Wipe All Memory</span>
              </button>
            </div>
          </div>
        </GlassPanel>
      </div>

      <ConfirmationDialog
        open={confirmAction === 'reset'}
        title="Restore Default Demo Samples?"
        description="Replaces current session records with the built-in synthetic privacy scenarios."
        confirmLabel="Restore Samples"
        tone="info"
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          resetDemoData();
          setConfirmAction(null);
        }}
      />

      <ConfirmationDialog
        open={confirmAction === 'wipe'}
        title="Wipe All Session Memory?"
        description="Deletes every scanned document, detection span, activity log entry, and profile edit from RAM immediately."
        confirmLabel="Wipe Memory Now"
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          purgeSessionMemory();
          setConfirmAction(null);
        }}
      />
    </div>
  );
}
