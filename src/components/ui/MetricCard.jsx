import React from 'react';
import GlassPanel from './GlassPanel';
import AnimatedCounter from './AnimatedCounter';

export default function MetricCard({
  title,
  value,
  suffix = '',
  subtitle,
  icon: Icon,
  trend,
  badge,
  accentClass = 'bg-spatial-cyan/12 text-spatial-cyan border-spatial-cyan/30',
  onClick,
}) {
  const isNumeric = typeof value === 'number';

  return (
    <GlassPanel
      onClick={onClick}
      hudAccent
      className={`group relative flex flex-col justify-between gap-3.5 hover:-translate-y-0.5 hover:shadow-cyanGlow ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-spatial-muted">
            {title}
          </p>
          <div className="flex items-baseline gap-2.5">
            <span className="text-3xl font-extrabold tracking-tight text-spatial-text">
              {isNumeric ? <AnimatedCounter value={value} suffix={suffix} /> : `${value}${suffix}`}
            </span>
            {badge}
          </div>
        </div>
        {Icon && (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border shadow-sm transition-transform duration-300 group-hover:scale-105 ${accentClass}`}
          >
            <Icon className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
        )}
      </div>

      {(subtitle || trend) && (
        <div className="flex items-center justify-between gap-2 border-t border-spatial-border pt-3 text-xs">
          <span className="text-ink-secondary">{subtitle}</span>
          {trend && (
            <span className="rounded-full border border-spatial-cyan/25 bg-spatial-cyan/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-spatial-cyan">
              {trend}
            </span>
          )}
        </div>
      )}
    </GlassPanel>
  );
}
