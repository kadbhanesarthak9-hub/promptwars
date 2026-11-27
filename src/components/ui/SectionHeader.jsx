import React from 'react';

export default function SectionHeader({
  eyebrow,
  title,
  description,
  actions,
  className = '',
}) {
  return (
    <div
      className={`spatial-enter flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between ${className}`}
    >
      <div className="space-y-1.5">
        {eyebrow && (
          <div className="inline-flex items-center gap-2 rounded-full border border-spatial-cyan/25 bg-spatial-cyan/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-spatial-cyan backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-spatial-cyan shadow-[0_0_8px_#55D6E8]" />
            <span>{eyebrow}</span>
          </div>
        )}
        <h1 className="text-2xl font-extrabold tracking-tight text-spatial-text sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}
