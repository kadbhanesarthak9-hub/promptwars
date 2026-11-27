import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Cpu,
  Eye,
  EyeOff,
  Lock,
  ScanLine,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { usePrivacy } from '../context/PrivacyContext';
import GlassPanel from '../components/ui/GlassPanel';
import MetricCard from '../components/ui/MetricCard';
import SectionHeader from '../components/ui/SectionHeader';
import RiskBadge from '../components/ui/RiskBadge';
import EmptyState from '../components/ui/EmptyState';
import ConfirmationDialog from '../components/ui/ConfirmationDialog';

export default function SecurityVaultPage() {
  const navigate = useNavigate();
  const {
    scans,
    metrics,
    setActiveScanId,
    deleteScan,
    purgeSessionMemory,
    resetDemoData,
  } = usePrivacy();

  const [wipeOpen, setWipeOpen] = useState(false);

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Ephemeral Browser Enclave • Zero Disk / Zero Cloud Storage"
        title="Security Vault (Session-Only)"
        description="Inspect temporary scan buffers held strictly in volatile React memory. Reloading or closing this tab wipes every document and finding immediately."
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate('/scanner')}
              className="inline-flex items-center gap-1.5 rounded-full bg-spatial-cyan px-4 py-2 text-xs font-bold text-spatial-onAccent shadow-cyanGlow transition hover:brightness-110"
            >
              <ScanLine className="h-3.5 w-3.5" aria-hidden="true" />
              <span>New Scan</span>
            </button>
            {scans.length > 0 && (
              <button
                type="button"
                onClick={() => setWipeOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-spatial-danger/45 bg-spatial-danger/10 px-4 py-2 text-xs font-semibold text-spatial-danger transition hover:bg-spatial-danger/20"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Wipe All Memory</span>
              </button>
            )}
          </div>
        }
      />

      {/* Ephemeral Architecture Banner */}
      <GlassPanel variant="strong" hud className="spatial-enter">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-spatial-cyan/35 bg-spatial-cyan/15 text-spatial-cyan">
              <Cpu className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-bold text-spatial-text">Zero Persistent Storage</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-spatial-muted">
                No scans, PII, files, or user data are saved to localStorage, cookies, or databases (only UI theme persists).
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-spatial-safe/35 bg-spatial-safe/15 text-spatial-safe">
              <Lock className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-bold text-spatial-text">Auto-Purge Lifecycle</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-spatial-muted">
                Window unload/pagehide hooks clear in-memory arrays automatically on exit.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-spatial-ice/35 bg-spatial-ice/15 text-spatial-ice">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-bold text-spatial-text">Sanitized TXT Export Only</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-spatial-muted">
                Redacted downloads are generated locally via Blob URLs with zero external requests.
              </p>
            </div>
          </div>
        </div>
      </GlassPanel>

      {/* Vault Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <MetricCard
          title="Ephemeral Vault Items"
          value={scans.length}
          subtitle="Held in active RAM only"
          icon={Lock}
          accent="cyan"
        />
        <MetricCard
          title="Redacted / Clean"
          value={metrics.protectedCount}
          subtitle="Ready for safe export"
          icon={CheckCircle2}
          accent="safe"
        />
        <MetricCard
          title="Sensitive Tokens Buffered"
          value={metrics.totalPiiDetected}
          subtitle="Cleared upon Wipe Memory or reload"
          icon={EyeOff}
          accent="warn"
        />
      </div>

      {/* Vault Buffer Grid */}
      {scans.length === 0 ? (
        <EmptyState
          icon={Cpu}
          title="Security Vault Memory Is Empty"
          description="No documents or PII fragments currently reside in volatile memory."
          action={
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => navigate('/scanner')}
                className="rounded-full bg-spatial-cyan px-5 py-2 text-xs font-bold text-spatial-onAccent shadow-cyanGlow"
              >
                Scan Document
              </button>
              <button
                type="button"
                onClick={resetDemoData}
                className="rounded-full border border-spatial-border bg-spatial-elevated px-4 py-2 text-xs font-semibold text-spatial-text hover:border-spatial-cyan/50"
              >
                Restore Demo Samples
              </button>
            </div>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {scans.map((scan) => (
            <GlassPanel
              key={scan.id}
              className="spatial-enter flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md border border-spatial-border bg-spatial-bg px-2 py-0.5 font-mono text-[10px] font-semibold text-spatial-cyan">
                    {scan.fileType} &bull; {scan.fileSize}
                  </span>
                  <RiskBadge level={scan.riskLevel} />
                </div>

                <div>
                  <h2 className="truncate text-sm font-bold text-spatial-text">
                    {scan.documentName}
                  </h2>
                  <p className="font-mono text-[11px] text-spatial-muted">
                    {scan.scanDate} &bull; {scan.status}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                  <div className="rounded-xl border border-spatial-border/70 bg-spatial-bg/75 px-3 py-2">
                    <span className="block text-[10px] text-spatial-muted">PII Matches</span>
                    <strong className="text-spatial-text">{scan.piiCount}</strong>
                  </div>
                  <div className="rounded-xl border border-spatial-border/70 bg-spatial-bg/75 px-3 py-2">
                    <span className="block text-[10px] text-spatial-muted">Risk Score</span>
                    <strong className="text-spatial-cyan">{scan.riskScore}/100</strong>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 border-t border-spatial-border/60 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setActiveScanId(scan.id);
                    navigate('/results');
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-spatial-border bg-spatial-elevated py-2 text-xs font-semibold text-spatial-text hover:border-spatial-cyan/50 hover:text-spatial-cyan"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Inspect</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveScanId(scan.id);
                    navigate('/redaction');
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-spatial-cyan/20 py-2 text-xs font-semibold text-spatial-cyan hover:bg-spatial-cyan/30"
                >
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Redact</span>
                </button>
                <button
                  type="button"
                  onClick={() => deleteScan(scan.id)}
                  aria-label={`Remove ${scan.documentName} from memory`}
                  className="inline-flex items-center justify-center rounded-xl border border-spatial-danger/35 bg-spatial-danger/10 p-2 text-spatial-danger hover:bg-spatial-danger/20"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </GlassPanel>
          ))}
        </div>
      )}

      <ConfirmationDialog
        open={wipeOpen}
        title="Purge Security Vault Memory?"
        description="Removes all temporary scan records and raw text snippets held in browser memory for this session."
        confirmLabel="Purge Vault Now"
        onCancel={() => setWipeOpen(false)}
        onConfirm={() => {
          purgeSessionMemory();
          setWipeOpen(false);
        }}
      />
    </div>
  );
}
