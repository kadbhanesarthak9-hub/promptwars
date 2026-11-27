import React, { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmationDialog({
  open,
  title,
  subtitle,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'critical',
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const handleEsc = (e) => {
      if (e.key === 'Escape') onCancel?.();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onCancel]);

  if (!open) return null;

  const isCritical = tone === 'critical';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-spatial-bg/80 p-4 backdrop-blur-md"
      onClick={onCancel}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-panel-strong hud-corners w-full max-w-md rounded-3xl p-6 shadow-glass"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              style={{
                backgroundColor: isCritical ? 'var(--risk-high-bg)' : 'var(--risk-med-bg)',
                color: isCritical ? 'var(--risk-high-text)' : 'var(--risk-med-text)',
                borderColor: isCritical ? 'var(--risk-high-border)' : 'var(--risk-med-border)',
              }}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border"
            >
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3 id="confirm-dialog-title" className="text-base font-bold text-spatial-text">
                {title}
              </h3>
              {subtitle && <p className="text-xs text-spatial-muted">{subtitle}</p>}
            </div>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onCancel}
            className="rounded-full p-1.5 text-spatial-muted transition hover:bg-spatial-cyan/10 hover:text-spatial-text focus:outline-none focus:ring-2 focus:ring-spatial-cyan"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-ink-secondary">{description}</p>

        <div className="mt-6 flex flex-wrap justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full border border-spatial-border bg-spatial-secondary/80 px-4 py-2 text-xs font-semibold text-spatial-text transition hover:border-spatial-cyan/40 focus:outline-none focus:ring-2 focus:ring-spatial-cyan"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-full px-5 py-2 text-xs font-bold text-spatial-onAccent transition focus:outline-none focus:ring-2 ${
              isCritical
                ? 'bg-spatial-critical hover:brightness-110 focus:ring-spatial-critical'
                : 'bg-spatial-cyan hover:brightness-110 focus:ring-spatial-cyan'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
