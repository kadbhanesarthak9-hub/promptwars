import React, { useMemo } from 'react';
import { Crosshair, ShieldCheck } from 'lucide-react';
import { usePrivacy } from '../../context/PrivacyContext';
import { getCategoryMeta } from '../../utils/piiUtils';
import { getThemePalette } from '../../utils/themePalette';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

const RING_RADIUS_BY_SEVERITY = {
  High: 28,
  Medium: 56,
  Low: 82,
};

/**
 * Spatial PrivacyRadar orbital sweep component.
 * Plots detected PII entities from the active scan across severity rings
 * (High inner core, Medium mid orbit, Low outer perimeter) with keyboard
 * and click support for filtering or inspecting detections.
 */
export default function PrivacyRadar({
  detections = [],
  selectedCategory = 'all',
  onSelectCategory,
  activeDetectionId,
  onSelectDetection,
}) {
  const { settings } = usePrivacy();
  const palette = useMemo(() => getThemePalette(settings.theme), [settings.theme]);
  const prefersReduced = usePrefersReducedMotion();

  const blips = useMemo(() => {
    const visible =
      selectedCategory === 'all'
        ? detections
        : detections.filter((d) => (d.categoryId || d.category) === selectedCategory);

    return visible.map((det, idx) => {
      const catId = det.categoryId || det.category;
      const meta = getCategoryMeta(catId);
      const radiusPct = RING_RADIUS_BY_SEVERITY[meta.severity] ?? 60;
      const offsetSeed = det.start ?? det.startIndex ?? idx * 13;
      const angle = ((idx * 137.508 + offsetSeed * 7) % 360) * (Math.PI / 180);
      const x = 140 + Math.cos(angle) * (radiusPct * 1.15);
      const y = 140 + Math.sin(angle) * (radiusPct * 1.15);
      const color = det.selected
        ? palette.severity[meta.severity] || palette.cyan
        : palette.cyan;
      return {
        ...det,
        categoryId: catId,
        meta,
        x,
        y,
        color,
      };
    });
  }, [detections, palette, selectedCategory]);

  const highCount = blips.filter((b) => b.meta.severity === 'High').length;
  const medCount = blips.filter((b) => b.meta.severity === 'Medium').length;
  const lowCount = blips.filter((b) => b.meta.severity === 'Low').length;

  return (
    <div className="flex flex-col gap-3">
      <div className="relative mx-auto aspect-square w-full max-w-[300px] overflow-hidden rounded-full border border-spatial-border bg-spatial-bg/90 p-2 shadow-inner">
        <svg
          viewBox="0 0 280 280"
          role="img"
          aria-label={`Privacy radar showing ${blips.length} plotted PII findings`}
          className="h-full w-full"
        >
          <defs>
            <radialGradient id="radarField" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={palette.cyan} stopOpacity={palette.radar.fieldInnerOpacity} />
              <stop offset="65%" stopColor={palette.blue} stopOpacity="0.06" />
              <stop offset="100%" stopColor={palette.radar.fieldOuterColor} stopOpacity="0" />
            </radialGradient>
            <linearGradient id="radarSweepGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={palette.radar.sweepColor} stopOpacity="0" />
              <stop offset="100%" stopColor={palette.radar.sweepColor} stopOpacity="0.34" />
            </linearGradient>
          </defs>

          <circle cx="140" cy="140" r="130" fill="url(#radarField)" />

          {/* Concentric severity orbit rings */}
          <circle
            cx="140"
            cy="140"
            r="34"
            fill="none"
            stroke={palette.severity.High}
            strokeOpacity="0.38"
            strokeDasharray="3 3"
          />
          <circle
            cx="140"
            cy="140"
            r="68"
            fill="none"
            stroke={palette.severity.Medium}
            strokeOpacity="0.36"
            strokeDasharray="4 4"
          />
          <circle
            cx="140"
            cy="140"
            r="102"
            fill="none"
            stroke={palette.severity.Low}
            strokeOpacity="0.32"
          />
          <circle
            cx="140"
            cy="140"
            r="128"
            fill="none"
            stroke={palette.radar.ringStroke}
            strokeWidth="1.5"
          />

          {/* Crosshair axes */}
          <line x1="12" y1="140" x2="268" y2="140" stroke={palette.radar.ringStroke} strokeWidth="1" />
          <line x1="140" y1="12" x2="140" y2="268" stroke={palette.radar.ringStroke} strokeWidth="1" />

          {/* Animated radar sweep wedge */}
          {!prefersReduced && (
            <g>
              <path
                d="M140,140 L140,14 A126,126 0 0,1 245,75 Z"
                fill="url(#radarSweepGrad)"
              >
                <animateTransform
                  attributeName="transform"
                  type="rotate"
                  from="0 140 140"
                  to="360 140 140"
                  dur="5.5s"
                  repeatCount="indefinite"
                />
              </path>
            </g>
          )}

          {/* Core shield hub */}
          <circle cx="140" cy="140" r="6" fill={palette.cyan} fillOpacity="0.9" />

          {/* Detection blips */}
          {blips.map((blip) => {
            const isActive = blip.id === activeDetectionId;
            return (
              <g
                key={blip.id}
                onClick={() => {
                  onSelectDetection?.(blip);
                  onSelectCategory?.(blip.categoryId);
                }}
                className="cursor-pointer"
              >
                <circle
                  cx={blip.x}
                  cy={blip.y}
                  r={isActive ? 9 : 6.5}
                  fill={blip.color}
                  fillOpacity={isActive ? 0.35 : 0.2}
                  stroke={blip.color}
                  strokeWidth={isActive ? 1.8 : 1}
                />
                <circle cx={blip.x} cy={blip.y} r={isActive ? 4 : 3} fill={blip.color} />
              </g>
            );
          })}
        </svg>

        {blips.length === 0 && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <ShieldCheck className="h-6 w-6 text-spatial-safe" aria-hidden="true" />
            <span className="mt-1 font-mono text-[10px] uppercase tracking-wider text-spatial-muted">
              Perimeter Clear
            </span>
          </div>
        )}
      </div>

      {/* Ring breakdown telemetry */}
      <div className="grid grid-cols-3 gap-2 text-center font-mono text-[11px]">
        <div className="rounded-xl border border-spatial-danger/25 bg-spatial-danger/10 px-2 py-1.5">
          <p className="text-[10px] uppercase text-spatial-danger">Inner / High</p>
          <p className="text-sm font-bold text-spatial-text">{highCount}</p>
        </div>
        <div className="rounded-xl border border-spatial-warn/25 bg-spatial-warn/10 px-2 py-1.5">
          <p className="text-[10px] uppercase text-spatial-warn">Mid / Med</p>
          <p className="text-sm font-bold text-spatial-text">{medCount}</p>
        </div>
        <div className="rounded-xl border border-spatial-safe/25 bg-spatial-safe/10 px-2 py-1.5">
          <p className="text-[10px] uppercase text-spatial-safe">Outer / Low</p>
          <p className="text-sm font-bold text-spatial-text">{lowCount}</p>
        </div>
      </div>

      {blips.length > 0 && onSelectDetection && (
        <div className="flex items-center justify-center gap-1.5 text-[11px] text-spatial-muted">
          <Crosshair className="h-3.5 w-3.5 text-spatial-cyan" aria-hidden="true" />
          <span>Click a radar node to filter its PII category or inspect its span</span>
        </div>
      )}
    </div>
  );
}
