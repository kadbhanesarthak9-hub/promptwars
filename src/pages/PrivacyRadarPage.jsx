import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckSquare,
  EyeOff,
  FileSearch,
  Radar as RadarIcon,
  Square,
} from 'lucide-react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { usePrivacy } from '../context/PrivacyContext';
import { PII_CATEGORIES } from '../data/mockPrivacyData';
import { getThemePalette } from '../utils/themePalette';
import GlassPanel from '../components/ui/GlassPanel';
import SectionHeader from '../components/ui/SectionHeader';
import RiskBadge from '../components/ui/RiskBadge';
import PIIHighlight from '../components/ui/PIIHighlight';
import EmptyState from '../components/ui/EmptyState';
import PrivacyRadar from '../components/radar/PrivacyRadar';
import GlassChartTooltip from '../components/ui/GlassChartTooltip';

export default function PrivacyRadarPage() {
  const navigate = useNavigate();
  const {
    scans,
    activeScan,
    setActiveScanId,
    settings,
    toggleDetectionSelection,
    selectAllDetectionsForScan,
  } = usePrivacy();

  const palette = useMemo(() => getThemePalette(settings.theme), [settings.theme]);

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [focusedDetectionId, setFocusedDetectionId] = useState(null);

  useEffect(() => {
    setSelectedCategory('all');
    setFocusedDetectionId(null);
  }, [activeScan?.id]);

  const radarChartData = useMemo(() => {
    if (!activeScan) return [];
    return PII_CATEGORIES.map((cat) => {
      const count = activeScan.detections.filter((d) => d.categoryId === cat.id).length;
      return {
        category: cat.label.split(' ')[0],
        fullName: cat.label,
        detections: count,
      };
    });
  }, [activeScan]);

  if (!activeScan) {
    return (
      <EmptyState
        icon={RadarIcon}
        title="Privacy Radar Offline — No Active Scan"
        description="Run a scan in the Scanner Bay to plot live PII signals across orbital severity rings."
        action={
          <button
            type="button"
            onClick={() => navigate('/scanner')}
            className="rounded-full bg-spatial-cyan px-5 py-2.5 text-xs font-bold text-spatial-onAccent shadow-cyanGlow"
          >
            Open Scanner Bay
          </button>
        }
      />
    );
  }

  const selectedCount = activeScan.detections.filter((d) => d.selected).length;
  const visibleDetections =
    selectedCategory === 'all'
      ? activeScan.detections
      : activeScan.detections.filter((d) => d.categoryId === selectedCategory);

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Orbital Detection Field • Selective Entity Control"
        title="Privacy Radar & Threat Surface"
        description="Visualize active document PII findings mapped by severity ring, filter by signature class, and toggle redaction targets."
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <label htmlFor="radar-scan-select" className="sr-only">
              Select scan for Privacy Radar
            </label>
            <select
              id="radar-scan-select"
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
              onClick={() => navigate('/redaction')}
              className="inline-flex items-center gap-2 rounded-full bg-spatial-cyan px-4 py-2 text-xs font-bold text-spatial-onAccent shadow-cyanGlow transition hover:brightness-110"
            >
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Redact Selected ({selectedCount})</span>
            </button>
          </div>
        }
      />

      {/* Radar Sweep + Polar Category Signature */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <GlassPanel variant="strong" hud className="spatial-enter lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-spatial-cyan">
                Severity Orbital Sweep
              </p>
              <h2 className="text-sm font-bold text-spatial-text">Live Detection Radar</h2>
            </div>
            <RiskBadge level={activeScan.riskLevel} />
          </div>

          <PrivacyRadar
            detections={activeScan.detections}
            selectedCategory={selectedCategory}
            onSelectCategory={(cat) =>
              setSelectedCategory((prev) => (prev === cat ? 'all' : cat))
            }
            activeDetectionId={focusedDetectionId}
            onSelectDetection={(det) => setFocusedDetectionId(det.id)}
          />
        </GlassPanel>

        <GlassPanel className="spatial-enter flex flex-col justify-between lg:col-span-7">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-spatial-cyan">
                8-Axis Signature Footprint
              </p>
              <h2 className="text-sm font-bold text-spatial-text">
                Category Concentration Matrix
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => selectAllDetectionsForScan(activeScan.id, true)}
                className="inline-flex items-center gap-1 rounded-full border border-spatial-border bg-spatial-elevated px-3 py-1 text-[11px] font-semibold text-spatial-text hover:border-spatial-cyan/50 hover:text-spatial-cyan"
              >
                <CheckSquare className="h-3 w-3" aria-hidden="true" />
                <span>Select All</span>
              </button>
              <button
                type="button"
                onClick={() => selectAllDetectionsForScan(activeScan.id, false)}
                className="inline-flex items-center gap-1 rounded-full border border-spatial-border bg-spatial-elevated px-3 py-1 text-[11px] font-semibold text-spatial-muted hover:text-spatial-text"
              >
                <Square className="h-3 w-3" aria-hidden="true" />
                <span>Clear All</span>
              </button>
            </div>
          </div>

          <div className="h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="74%" data={radarChartData}>
                <PolarGrid stroke={palette.polarGridStroke} />
                <PolarAngleAxis
                  dataKey="category"
                  tick={{ fill: palette.text, fontSize: 11 }}
                />
                <PolarRadiusAxis
                  angle={30}
                  allowDecimals={false}
                  tick={{ fill: palette.muted, fontSize: 10 }}
                />
                <Tooltip content={<GlassChartTooltip />} />
                <Radar
                  name="Flagged Entities"
                  dataKey="detections"
                  stroke={palette.cyan}
                  fill={palette.cyan}
                  fillOpacity={0.28}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Interactive Category Filter Chips */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                selectedCategory === 'all'
                  ? 'border-spatial-cyan bg-spatial-cyan/15 text-spatial-cyan'
                  : 'border-spatial-border bg-spatial-bg text-spatial-muted hover:text-spatial-text'
              }`}
            >
              All ({activeScan.detections.length})
            </button>
            {PII_CATEGORIES.map((cat) => {
              const count = activeScan.detections.filter((d) => d.categoryId === cat.id).length;
              if (count === 0) return null;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() =>
                    setSelectedCategory((prev) => (prev === cat.id ? 'all' : cat.id))
                  }
                  className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                    selectedCategory === cat.id
                      ? 'border-spatial-cyan bg-spatial-cyan/15 text-spatial-cyan'
                      : 'border-spatial-border bg-spatial-bg text-spatial-muted hover:text-spatial-text'
                  }`}
                >
                  {cat.label} ({count})
                </button>
              );
            })}
          </div>
        </GlassPanel>
      </div>

      {/* Inline Highlight + Granular Toggle List */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <GlassPanel className="spatial-enter lg:col-span-7">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-spatial-text">Highlighted Source Buffer</h2>
              <p className="text-xs text-spatial-muted">
                Click any glowing PII token to include or exclude it from redaction.
              </p>
            </div>
            <FileSearch className="h-4 w-4 text-spatial-cyan" aria-hidden="true" />
          </div>
          <div className="max-h-96 overflow-y-auto rounded-2xl border border-spatial-border bg-spatial-bg/90 p-4">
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
              Detected Entity List ({visibleDetections.length})
            </h2>
            <span className="font-mono text-[11px] text-spatial-cyan">
              {selectedCount} armed for redaction
            </span>
          </div>
          <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
            {visibleDetections.map((det) => (
              <label
                key={det.id}
                className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3 transition ${
                  det.id === focusedDetectionId
                    ? 'border-spatial-cyan bg-spatial-cyan/15'
                    : det.selected
                      ? 'border-spatial-cyan/35 bg-spatial-bg/75'
                      : 'border-spatial-border/70 bg-spatial-bg/40 opacity-70'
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
                      {det.categoryId.toUpperCase()} &bull; Offset {det.start}-{det.end}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full border border-spatial-border bg-spatial-elevated px-2 py-0.5 font-mono text-[10px] text-spatial-cyan">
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
