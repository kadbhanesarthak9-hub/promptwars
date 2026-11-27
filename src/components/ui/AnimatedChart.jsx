import React from 'react';
import GlassPanel from './GlassPanel';

export default function AnimatedChart({
  title,
  subtitle,
  action,
  children,
  className = '',
  heightClass = 'h-72',
}) {
  return (
    <GlassPanel hudAccent className={`flex flex-col gap-4 ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold tracking-tight text-spatial-text sm:text-base">{title}</h3>
          {subtitle && <p className="mt-0.5 text-xs text-spatial-muted">{subtitle}</p>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      <div className={`w-full min-w-0 ${heightClass}`}>{children}</div>
    </GlassPanel>
  );
}
