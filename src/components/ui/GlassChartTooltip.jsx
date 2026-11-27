import React from 'react';

export default function GlassChartTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="glass-panel-strong rounded-2xl px-3.5 py-2.5 text-xs shadow-glass-sm">
      {label && <p className="mb-1.5 font-bold text-ink-primary">{label}</p>}
      <div className="space-y-1">
        {payload.map((entry, index) => (
          <div key={`${entry.name}-${index}`} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-ink-secondary">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color || '#55D6E8' }}
              />
              <span>{entry.name}</span>
            </span>
            <span className="font-bold text-ink-primary">{entry.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
