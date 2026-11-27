import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckSquare,
  EyeOff,
  FileSearch,
  Radar,
  ShieldAlert,
  Square,
} from 'lucide-react';
import { usePrivacy } from '../context/PrivacyContext';
import { PII_CATEGORIES } from '../data/mockPrivacyData';
import GlassPanel from '../components/ui/GlassPanel';
import MetricCard from '../components/ui/MetricCard';
import SectionHeader from '../components/ui/SectionHeader';
import RiskBadge from '../components/ui/RiskBadge';
import PIIHighlight from '../components/ui/PIIHighlight';
import EmptyState from '../components/ui/EmptyState';

export default function ResultsPage() {
  const navigate = useNavigate();
  const {
    scans,
    activeScan,
    setActiveScanId,
    toggleDetectionSelection,
    setCategorySelectionForScan,
    selectAllDetectionsForScan,
  } = usePrivacy();

  const [categoryFilter, setCategoryFilter] = useState('all');

  const categorySummary = useMemo(() => {
    if (!activeScan) return [];
    return PII_CATEGORIES.map((cat) => {
      const matches = activeScan.detections.filter((d) => d.categoryId === cat.id);
      return {
        ...cat,
        count: matches.length,
        selectedCount: matches.filter((m) => m.selected).length,
      };
    });
  }, [activeScan]);

  if (!activeScan) {
    return (
      <EmptyState
        icon={FileSearch}
        title="No Scan Results Selected"
        description="Run an in-memory scan in the Scanner Bay to inspect detected PII categories, exact character offsets, and risk scores."
        action={
          <button
            type="button"
            onClick={() => navigate('/scanner')}
            className="rounded-full bg-spatial-cyan px-5 py-2.5 text-xs font-bold text-spatial-onAccent shadow-cyanGlow"
          >
            Go to Scanner Bay
          </button>
        }
      />
    );
  }

  const selectedCount = activeScan.detections.filter((d) => d.selected).length;
  const visibleDetections =
    categoryFilter === 'all'
      ? activeScan.detections
      : activeScan.detections.filter((d) => d.categoryId === categoryFilter);

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Detection Ledger • Exact Character Offsets"
        title="PII Detection Results"
        description="Inspect matched sensitive spans, filter by PII class, and choose exact entities to sanitize in Redaction Studio."
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <label htmlFor="results-scan-selector" className="sr-only">
              Select scanned document
            </label>
            <select
              id="results-scan-selector"
              value={activeScan.id}
              onChange={(e) => setActiveScanId(e.target.value)}
              className="rounded-full border border-spatial-border bg-spatial-panel px-4 py-2 text-xs font-semibold text-spatial-text focus:outline-none focus:ring-2 focus:ring-spatial-cyan"
            >
              {scans.map((scan) => (
                <option key={scan.id} value={scan.id}>
                  {scan.documentName} ({scan.piiCount} PII)
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => navigate('/radar')}
              className="inline-flex items-center gap-1.5 rounded-full border border-spatial-border bg-spatial-elevated px-4 py-2 text-xs font-semibold text-spatial-text transition hover:border-spatial-cyan/50 hover:text-spatial-cyan"
            >
              <Radar className="h-3.5 w-3.5 text-spatial-cyan" aria-hidden="true" />
              <span>Radar View</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/redaction')}
              className="inline-flex items-center gap-2 rounded-full bg-spatial-cyan px-5 py-2 text-xs font-bold text-spatial-onAccent shadow-cyanGlow transition hover:brightness-110"
            >
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Redaction Studio ({selectedCount})</span>
            </button>
          </div>
        }
      />

      {/* Top Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Target Document"
          value={activeScan.documentName}
          subtitle={`${activeScan.fileType} • ${activeScan.fileSize}`}
          icon={FileSearch}
          accent="cyan"
        />
        <MetricCard
          title="Detected PII Spans"
          value={activeScan.piiCount}
          subtitle={`${selectedCount} armed for redaction`}
          icon={ShieldAlert}
          accent="warn"
        />
        <MetricCard
          title="Risk Score"
          value={activeScan.riskScore}
          suffix="/100"
          subtitle={`${activeScan.riskLevel} exposure level`}
          icon={Radar}
          accent={activeScan.riskLevel === 'High' ? 'danger' : 'safe'}
        />
        <GlassPanel variant="strong" className="flex flex-col justify-between">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-spatial-muted">
            Status &amp; Severity
          </p>
          <div className="my-2 flex flex-wrap items-center gap-2">
            <RiskBadge level={activeScan.riskLevel} size="md" />
            <span className="rounded-full border border-spatial-border bg-spatial-elevated px-2.5 py-1 font-mono text-[11px] text-spatial-text">
              {activeScan.status}
            </span>
          </div>
          <p className="font-mono text-[11px] text-spatial-muted">{activeScan.scanDate}</p>
        </GlassPanel>
      </div>

      {/* Category Chips Grid */}
      <GlassPanel className="spatial-enter">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-spatial-text">8-Category Detection Matrix</h2>
            <p className="text-xs text-spatial-muted">
              Click a category to filter or use the bulk switch to select/deselect an entire class.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => selectAllDetectionsForScan(activeScan.id, true)}
              className="inline-flex items-center gap-1 rounded-full border border-spatial-border bg-spatial-elevated px-3 py-1 text-[11px] font-semibold text-spatial-text hover:border-spatial-cyan/50"
            >
              <CheckSquare className="h-3 w-3 text-spatial-cyan" aria-hidden="true" />
              <span>Select All</span>
            </button>
            <button
              type="button"
              onClick={() => selectAllDetectionsForScan(activeScan.id, false)}
              className="inline-flex items-center gap-1 rounded-full border border-spatial-border bg-spatial-elevated px-3 py-1 text-[11px] font-semibold text-spatial-muted hover:text-spatial-text"
            >
              <Square className="h-3 w-3" aria-hidden="true" />
              <span>Deselect All</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {categorySummary.map((cat) => {
            const isActive = categoryFilter === cat.id;
            return (
              <div
                key={cat.id}
                className={`flex items-center justify-between gap-2 rounded-xl border p-3 transition ${
                  isActive
                    ? 'border-spatial-cyan bg-spatial-cyan/10'
                    : 'border-spatial-border bg-spatial-bg/70'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setCategoryFilter((prev) => (prev === cat.id ? 'all' : cat.id))}
                  className="min-w-0 flex-1 text-left focus:outline-none"
                >
                  <p className="truncate text-xs font-bold text-spatial-text">{cat.label}</p>
                  <p className="font-mono text-[11px] text-spatial-muted">
                    {cat.selectedCount}/{cat.count} selected
                  </p>
                </button>
                {cat.count > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setCategorySelectionForScan(
                        activeScan.id,
                        cat.id,
                        cat.selectedCount < cat.count
                      )
                    }
                    className="rounded-lg border border-spatial-border bg-spatial-elevated px-2 py-1 font-mono text-[10px] font-semibold text-spatial-cyan hover:border-spatial-cyan/60"
                  >
                    {cat.selectedCount < cat.count ? 'Arm' : 'Skip'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </GlassPanel>

      {/* Highlight + Entity Ledger */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <GlassPanel variant="strong" hud className="spatial-enter lg:col-span-7">
          <h2 className="mb-3 text-sm font-bold text-spatial-text">
            Annotated Document Stream
          </h2>
          <div className="max-h-[420px] overflow-y-auto rounded-2xl border border-spatial-border bg-spatial-bg/90 p-4">
            <PIIHighlight
              text={activeScan.sourceText}
              detections={activeScan.detections}
              onSelectDetection={(detId) => toggleDetectionSelection(activeScan.id, detId)}
            />
          </div>
        </GlassPanel>

        <GlassPanel className="spatial-enter lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-spatial-text">
              Entity Ledger ({visibleDetections.length})
            </h2>
            {categoryFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setCategoryFilter('all')}
                className="font-mono text-[11px] text-spatial-cyan hover:underline"
              >
                Reset Filter
              </button>
            )}
          </div>

          <div className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
            {visibleDetections.map((det) => (
              <label
                key={det.id}
                className={`flex cursor-pointer items-center justify-between gap-2.5 rounded-xl border p-3 transition ${
                  det.selected
                    ? 'border-spatial-cyan/40 bg-spatial-bg/85'
                    : 'border-spatial-border/70 bg-spatial-bg/45 opacity-70'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={det.selected}
                    onChange={() => toggleDetectionSelection(activeScan.id, det.id)}
                    className="h-4 w-4 rounded border-spatial-border bg-spatial-bg text-spatial-cyan focus:ring-spatial-cyan"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-mono text-xs font-semibold text-spatial-text">
                      {det.value}
                    </p>
                    <p className="font-mono text-[10px] text-spatial-muted">
                      {det.categoryId.toUpperCase()} &bull; [{det.start}:{det.end}]
                    </p>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-[11px] font-semibold text-spatial-cyan">
                  {det.confidence}%
                </span>
              </label>
            ))}
          </div>
        </GlassPanel>
      </div>
    </div>
  );
}
