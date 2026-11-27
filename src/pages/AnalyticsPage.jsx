import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, FileCheck2, ScanEye, ShieldAlert } from 'lucide-react';
import { usePrivacy } from '../context/PrivacyContext';
import { getThemePalette } from '../utils/themePalette';
import SectionHeader from '../components/ui/SectionHeader';
import MetricCard from '../components/ui/MetricCard';
import AnimatedChart from '../components/ui/AnimatedChart';
import GlassPanel from '../components/ui/GlassPanel';
import GlassChartTooltip from '../components/ui/GlassChartTooltip';
import EmptyState from '../components/ui/EmptyState';

export default function AnalyticsPage() {
  const navigate = useNavigate();
  const { scans, metrics, settings, resetDemoData } = usePrivacy();
  const palette = useMemo(() => getThemePalette(settings.theme), [settings.theme]);

  const categoryChartData = useMemo(
    () =>
      metrics.categoryCounts.map((c) => ({
        ...c,
        shortName: c.name
          .replace(' Details', '')
          .replace(' Number', '')
          .replace(' Address', '')
          .replace(' Date of Birth', 'DOB'),
        fill: palette.severity[c.severity] || palette.cyan,
      })),
    [metrics.categoryCounts, palette]
  );

  const riskPieData = useMemo(
    () =>
      metrics.riskBreakdown.map((item) => ({
        ...item,
        color: palette.severity[item.level] || palette.cyan,
      })),
    [metrics.riskBreakdown, palette]
  );

  const sessionTrendData = useMemo(
    () =>
      [...scans]
        .reverse()
        .map((scan, index) => ({
          name: `S${index + 1}`,
          documentName: scan.documentName,
          riskScore: scan.riskScore,
          piiCount: scan.piiCount,
        })),
    [scans]
  );

  const highRiskCount = metrics.riskBreakdown.find((r) => r.level === 'High')?.count || 0;
  const topClass = metrics.categoryCounts[0];

  if (scans.length === 0) {
    return (
      <EmptyState
        icon={BarChart3}
        title="No Analytics Telemetry in Session Memory"
        description="Run a scan in the Scanner Bay or restore sample records to compute risk breakdowns and category distributions."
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
              Restore Demo Samples
            </button>
          </div>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Session Telemetry • Derived From In-Memory Scans"
        title="Privacy & PII Analytics"
        description="Analyze category density, document risk trajectories, and severity breakdowns directly from your active browser memory."
      />

      {/* Overview Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Session Documents"
          value={metrics.totalDocuments}
          subtitle={`${metrics.protectedCount} protected or redacted`}
          icon={FileCheck2}
          accent="cyan"
        />
        <MetricCard
          title="Flagged PII Entities"
          value={metrics.totalPiiDetected}
          subtitle="Detected across session scans"
          icon={ScanEye}
          accent="safe"
        />
        <MetricCard
          title="High-Risk Documents"
          value={highRiskCount}
          subtitle="Require immediate masking"
          icon={ShieldAlert}
          accent="danger"
        />
        <MetricCard
          title="Top PII Class"
          value={topClass?.name.split(' ')[0] || 'None'}
          subtitle={`${topClass?.count || 0} occurrences`}
          icon={BarChart3}
          accent="warn"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <AnimatedChart
          className="spatial-enter lg:col-span-8"
          title="Session Risk Score & Entity Trajectory"
          subtitle="Ordered across scans currently held in browser RAM (S1 oldest to latest)"
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={sessionTrendData} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="analyticsCyanGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={palette.cyan} stopOpacity={0.44} />
                  <stop offset="95%" stopColor={palette.cyan} stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="analyticsSafeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={palette.severity.Medium} stopOpacity={0.34} />
                  <stop offset="95%" stopColor={palette.severity.Medium} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="4 4" stroke={palette.gridStroke} />
              <XAxis
                dataKey="name"
                tick={{ fill: palette.muted, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: palette.muted, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<GlassChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: '12px', color: palette.text }} />
              <Area
                type="monotone"
                dataKey="riskScore"
                name="Risk Score"
                stroke={palette.cyan}
                strokeWidth={2.3}
                fill="url(#analyticsCyanGrad)"
              />
              <Area
                type="monotone"
                dataKey="piiCount"
                name="PII Count"
                stroke={palette.severity.Medium}
                strokeWidth={2}
                fill="url(#analyticsSafeGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </AnimatedChart>

        <AnimatedChart
          className="spatial-enter lg:col-span-4"
          title="Severity Distribution"
          subtitle="Documents grouped by risk tier"
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={riskPieData}
                dataKey="count"
                nameKey="level"
                cx="50%"
                cy="48%"
                innerRadius={52}
                outerRadius={82}
                paddingAngle={4}
              >
                {riskPieData.map((entry) => (
                  <Cell key={entry.level} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<GlassChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
            </PieChart>
          </ResponsiveContainer>
        </AnimatedChart>
      </div>

      {/* Category Distribution Bar Chart + Table */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <AnimatedChart
          className="spatial-enter lg:col-span-7"
          title="8-Category Detection Breakdown"
          subtitle="Total flagged instances per PII classifier in session memory"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryChartData} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="4 4" stroke={palette.gridStroke} />
              <XAxis
                dataKey="shortName"
                tick={{ fill: palette.muted, fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: palette.muted, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<GlassChartTooltip />} />
              <Bar dataKey="count" name="Matches" radius={[6, 6, 0, 0]}>
                {categoryChartData.map((entry) => (
                  <Cell key={entry.id} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </AnimatedChart>

        <GlassPanel className="spatial-enter lg:col-span-5">
          <h2 className="mb-3 text-sm font-bold text-spatial-text">
            Classifier Summary Table
          </h2>
          <div className="space-y-2">
            {categoryChartData.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between rounded-xl border border-spatial-border/75 bg-spatial-bg/70 px-3 py-2 text-xs"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: cat.fill }}
                  />
                  <span className="font-semibold text-spatial-text">{cat.name}</span>
                </div>
                <div className="flex items-center gap-3 font-mono text-[11px]">
                  <span className="text-spatial-muted">{cat.severity}</span>
                  <span className="font-bold text-spatial-cyan">{cat.count}</span>
                </div>
              </div>
            ))}
          </div>
        </GlassPanel>
      </div>
    </div>
  );
}
