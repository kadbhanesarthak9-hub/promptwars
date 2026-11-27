import React from 'react';
import { ShieldAlert, ShieldCheck, AlertTriangle } from 'lucide-react';

export default function RiskBadge({ level = 'Low', showIcon = true, size = 'sm' }) {
  const normalized = String(level).toLowerCase();

  const styles = {
    low: {
      bg: 'var(--risk-low-bg)',
      color: 'var(--risk-low-text)',
      border: 'var(--risk-low-border)',
      Icon: ShieldCheck,
      label: 'Low Risk',
    },
    medium: {
      bg: 'var(--risk-med-bg)',
      color: 'var(--risk-med-text)',
      border: 'var(--risk-med-border)',
      Icon: AlertTriangle,
      label: 'Medium Risk',
    },
    high: {
      bg: 'var(--risk-high-bg)',
      color: 'var(--risk-high-text)',
      border: 'var(--risk-high-border)',
      Icon: ShieldAlert,
      label: 'High Risk',
    },
  };

  const current = styles[normalized] || styles.low;
  const Icon = current.Icon;
  const sizeClass = size === 'md' ? 'px-3.5 py-1.5 text-xs' : 'px-2.5 py-1 text-[11px]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold tracking-wide backdrop-blur-sm ${sizeClass}`}
      style={{
        backgroundColor: current.bg,
        color: current.color,
        borderColor: current.border,
      }}
    >
      {showIcon && <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
      <span>{current.label}</span>
    </span>
  );
}
