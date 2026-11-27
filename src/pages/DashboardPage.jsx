import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  EyeOff,
  FileText,
  Radar,
  ScanLine,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { usePrivacy } from '../context/PrivacyContext';
import { getThemePalette } from '../utils/themePalette';
import SectionHeader from '../components/ui/SectionHeader';
import GlassPanel from '../components/ui/GlassPanel';
import MetricCard from '../components/ui/MetricCard';
import AnimatedChart from '../components/ui/AnimatedChart';
import RiskBadge from '../components/ui/RiskBadge';
import GlassChartTooltip from '../components/ui/GlassChartTooltip';
import EmptyState from '../components/ui/EmptyState';
import ConfirmationDialog from '../components/ui/ConfirmationDialog';
import SpatialGlobe from '../components/spatial/SpatialGlobe';

export default function DashboardPage() {
  const navigate = useNavigate();
  const {
    scans,
    activeScan,
    setActiveScanId,
    activityLog,
    metrics,
    settings,
    purgeSessionMemory,
    resetDemoData,
  } = usePrivacy();

  const palette = useMemo(() => getThemePalette(settings.theme), [settings.theme]);
  const [wipeOpen, setWipeOpen] = useState(false);

  const highRiskCount = useMemo(
    () => scans.filter((s) => s.riskLevel === 'High').length,
    [scans]
  );

  const sessionTimelineData = useMemo(
    () =>
      [...scans]
        .slice(0, 8)
        .reverse()
        .map((scan, idx) => ({
          name: scan.documentName.length > 14 ? `${scan.documentName.slice(0, 12)}..` : scan.documentName,
          label: `${idx + 1}. ${scan.documentName}`,
          riskScore: scan.riskScore,
          piiCount: scan.piiCount,
        })),
    [scans]
  );

  const categoryBarData = useMemo(
    () =>
      metrics.categoryCounts.map((c) => ({
        name: c.name
          .replace(' Details', '')
          .replace(' Number', '')
          .replace(' Address', '')
          .replace(' Date of Birth', 'DOB'),
        fullName: c.name,
        count: c.count,
        fill: palette.severity[c.severity] || palette.cyan,
      })),
    [metrics.categoryCounts, palette]
  );

  const maxCategoryCount = useMemo(
    () => Math.max(1, ...metrics.categoryCounts.map((c) => c.count)),
    [metrics.categoryCounts]
  );

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Spatial Intelligence • Zero Persistence • Browser Sandbox"
        title="Privacy Intelligence Command Center"
        description="Interactive orbital telemetry mapped strictly from active in-memory scans inside your browser session."
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate('/scanner')}
              className="inline-flex items-center gap-2 rounded-full bg-spatial-cyan px-4 py-2 text-xs font-bold text-spatial-onAccent shadow-cyanGlow transition hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-spatial-cyan"
            >
              <ScanLine className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Engage Scanner</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/redaction')}
              className="inline-flex items-center gap-2 rounded-full border border-spatial-border bg-spatial-elevated/85 px-4 py-2 text-xs font-semibold text-spatial-text transition hover:border-spatial-cyan/55 hover:text-spatial-cyan focus:outline-none focus:ring-2 focus:ring-spatial-cyan"
            >
              <EyeOff className="h-3.5 w-3.5 text-spatial-cyan" aria-hidden="true" />
              <span>Redaction Studio</span>
            </button>
            {scans.length > 0 && (
              <button
                type="button"
                onClick={() => setWipeOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-spatial-danger/40 bg-spatial-danger/10 px-3.5 py-2 text-xs font-semibold text-spatial-danger transition hover:bg-spatial-danger/20 focus:outline-none focus:ring-2 focus:ring-spatial-danger"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Wipe All Memory</span>
              </button>
            )}
          </div>
        }
      />

      {/* Top Metrics Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Privacy Posture Index"
          value={metrics.privacyScore}
          suffix="%"
          subtitle={`${metrics.dataProtectedPercent}% session docs protected`}
          icon={ShieldCheck}
          accent="cyan"
        />
        <MetricCard
          title="In-Memory Documents"
          value={metrics.totalDocuments}
          subtitle={`${metrics.protectedCount} redacted or clean`}
          icon={FileText}
          accent="safe"
        />
        <MetricCard
          title="Flagged PII Entities"
          value={metrics.totalPiiDetected}
          subtitle="Across 8 deterministic detectors"
          icon={Radar}
          accent="warn"
        />
        <MetricCard
          title="High-Risk Targets"
          value={highRiskCount}
          subtitle={highRiskCount > 0 ? 'Requires selective redaction' : 'No unmitigated high risk'}
          icon={ShieldAlert}
          accent="danger"
        />
      </div>

      {/* Centerpiece Spatial Globe + Tactical Telemetry Column */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <GlassPanel variant="strong" hud className="spatial-enter lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-spatial-cyan">
                Orbital Data Surface
              </p>
              <h2 className="text-base font-bold text-spatial-text">
                Spatial PII Exposure Network
              </h2>
            </div>
            {activeScan && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/results')}
                  className="inline-flex items-center gap-1 rounded-full border border-spatial-border bg-spatial-elevated px-3 py-1 text-[11px] font-semibold text-spatial-text transition hover:border-spatial-cyan/50 hover:text-spatial-cyan focus:outline-none focus:ring-2 focus:ring-spatial-cyan"
                >
                  <span>Results</span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/radar')}
                  className="inline-flex items-center gap-1 rounded-full border border-spatial-cyan/40 bg-spatial-cyan/15 px-3 py-1 text-[11px] font-semibold text-spatial-cyan transition hover:bg-spatial-cyan/25 focus:outline-none focus:ring-2 focus:ring-spatial-cyan"
                >
                  <Radar className="h-3 w-3" aria-hidden="true" />
                  <span>Privacy Radar</span>
                </button>
              </div>
            )}
          </div>

          <SpatialGlobe
            scans={scans}
            activeScanId={activeScan?.id}
            onSelectScan={setActiveScanId}
            heightClass="h-[320px] sm:h-[380px]"
          />
        </GlassPanel>

        <div className="flex flex-col gap-5 lg:col-span-5">
          {/* Category Density Breakdown */}
          <GlassPanel className="spatial-enter">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-spatial-cyan">
                  Detector Signal Load
                </p>
                <h2 className="text-sm font-bold text-spatial-text">Top PII Categories</h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/analytics')}
                className="font-mono text-[11px] font-semibold text-spatial-cyan hover:underline focus:outline-none focus:ring-2 focus:ring-spatial-cyan"
              >
                Analytics &rarr;
              </button>
            </div>

            {metrics.totalPiiDetected > 0 ? (
              <div className="space-y-2.5">
                {metrics.categoryCounts.slice(0, 5).map((cat) => {
                  const pct = Math.round((cat.count / maxCategoryCount) * 100);
                  const barColor = palette.severity[cat.severity] || palette.cyan;
                  return (
                    <div key={cat.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-spatial-text">{cat.name}</span>
                        <span className="font-mono text-[11px] text-spatial-muted">
                          {cat.count} &bull; {cat.severity}
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-spatial-bg">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${Math.max(4, pct)}%`, backgroundColor: barColor }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="py-6 text-center text-xs text-spatial-muted">
                No PII signals detected in current browser memory.
              </p>
            )}
          </GlassPanel>

          {/* Session Activity Log */}
          <GlassPanel className="spatial-enter flex-1">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-spatial-cyan" aria-hidden="true" />
                <h2 className="text-sm font-bold text-spatial-text">Session Activity Stream</h2>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-spatial-muted">
                Ephemeral
              </span>
            </div>

            {activityLog.length > 0 ? (
              <ul className="space-y-2.5">
                {activityLog.slice(0, 4).map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-spatial-border/70 bg-spatial-bg/60 px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-spatial-text">
                        {item.title}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-[11px] text-spatial-muted">
                        {item.detail}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] text-spatial-cyan">
                      {item.time}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-col items-center justify-center py-6 text-center">
                <p className="text-xs text-spatial-muted">Session event buffer is empty.</p>
                <button
                  type="button"
                  onClick={resetDemoData}
                  className="mt-2 rounded-full border border-spatial-border px-3 py-1 text-[11px] font-semibold text-spatial-cyan hover:border-spatial-cyan/50"
                >
                  Restore Demo Samples
                </button>
              </div>
            )}
          </GlassPanel>
        </div>
      </div>

      {/* Telemetry Charts Row */}
      {scans.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <AnimatedChart
            className="spatial-enter lg:col-span-6"
            title="Session Document Risk Profile"
            subtitle="Computed deterministic risk score (0-100) across in-memory scans"
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={sessionTimelineData}
                margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="dashRiskArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={palette.cyan} stopOpacity={0.42} />
                    <stop offset="95%" stopColor={palette.cyan} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" stroke={palette.gridStroke} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: palette.muted, fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: palette.muted, fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<GlassChartTooltip />} />
                <Area
                  type="monotone"
                  dataKey="riskScore"
                  name="Risk Score"
                  stroke={palette.cyan}
                  strokeWidth={2.2}
                  fill="url(#dashRiskArea)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </AnimatedChart>

          <AnimatedChart
            className="spatial-enter lg:col-span-6"
            title="Category Exposure Distribution"
            subtitle="Live entity counts grouped by 8 PII detectors"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryBarData}
                margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="4 4" stroke={palette.gridStroke} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: palette.muted, fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: palette.muted, fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<GlassChartTooltip />} />
                <Bar dataKey="count" name="Detections" radius={[6, 6, 0, 0]}>
                  {categoryBarData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </AnimatedChart>
        </div>
      ) : (
        <EmptyState
          icon={ScanLine}
          title="No Documents in Ephemeral Session"
          description="Session memory is clean. Launch the Scanner Bay to inspect pasted text or local documents with zero persistence."
          action={
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => navigate('/scanner')}
                className="rounded-full bg-spatial-cyan px-5 py-2 text-xs font-bold text-spatial-onAccent shadow-cyanGlow"
              >
                Open Scanner Bay
              </button>
              <button
                type="button"
                onClick={resetDemoData}
                className="rounded-full border border-spatial-border bg-spatial-elevated px-4 py-2 text-xs font-semibold text-spatial-text hover:border-spatial-cyan/50"
              >
                Load Demo Samples
              </button>
            </div>
          }
        />
      )}

      {/* Recent Session Records Strip */}
      {scans.length > 0 && (
        <GlassPanel className="spatial-enter">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-spatial-cyan">
                Quick Target Lock
              </p>
              <h2 className="text-sm font-bold text-spatial-text">Recent In-Memory Scans</h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/history')}
              className="font-mono text-[11px] font-semibold text-spatial-cyan hover:underline"
            >
              View Full History &rarr;
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {scans.slice(0, 4).map((scan) => {
              const isActive = scan.id === activeScan?.id;
              return (
                <div
                  key={scan.id}
                  className={`flex flex-col justify-between gap-3 rounded-2xl border p-3.5 transition ${
                    isActive
                      ? 'border-spatial-cyan/55 bg-spatial-cyan/10'
                      : 'border-spatial-border bg-spatial-bg/65 hover:border-spatial-ice/55'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded bg-spatial-elevated px-1.5 py-0.5 font-mono text-[10px] text-spatial-muted">
                        {scan.fileType}
                      </span>
                      <RiskBadge level={scan.riskLevel} />
                    </div>
                    <p className="truncate text-xs font-bold text-spatial-text">
                      {scan.documentName}
                    </p>
                    <p className="font-mono text-[11px] text-spatial-muted">
                      {scan.piiCount} PII &bull; Score {scan.riskScore}/100
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveScanId(scan.id);
                        navigate('/results');
                      }}
                      className="flex-1 rounded-lg border border-spatial-border bg-spatial-elevated py-1.5 text-[11px] font-semibold text-spatial-text transition hover:border-spatial-cyan/50 hover:text-spatial-cyan"
                    >
                      Inspect
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveScanId(scan.id);
                        navigate('/redaction');
                      }}
                      className="flex-1 rounded-lg bg-spatial-cyan/20 py-1.5 text-[11px] font-semibold text-spatial-cyan transition hover:bg-spatial-cyan/30"
                    >
                      Redact
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </GlassPanel>
      )}

      <ConfirmationDialog
        open={wipeOpen}
        title="Wipe All Session Memory?"
        description="This immediately clears all scanned documents, detected PII entities, activity events, and temporary profile changes from browser RAM. Nothing is stored remotely."
        confirmLabel="Wipe Memory Now"
        onCancel={() => setWipeOpen(false)}
        onConfirm={() => {
          purgeSessionMemory();
          setWipeOpen(false);
        }}
      />
    </div>
  );
}
