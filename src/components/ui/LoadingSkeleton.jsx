import React from 'react';

export default function LoadingSkeleton({ className = 'h-72', label = 'Initializing spatial telemetry...' }) {
  return (
    <div
      role="status"
      aria-label={label}
      className={`glass-panel-subtle relative flex flex-col items-center justify-center overflow-hidden rounded-3xl p-6 ${className}`}
    >
      <div className="h-20 w-20 animate-pulse rounded-full border border-spatial-cyan/30 bg-spatial-cyan/10" />
      <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.16em] text-spatial-muted">
        {label}
      </p>
    </div>
  );
}
