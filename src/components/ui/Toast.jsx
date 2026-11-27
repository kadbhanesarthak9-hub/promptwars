import React from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';
import { usePrivacy } from '../../context/PrivacyContext';

export default function ToastContainer() {
  const { toasts, dismissToast } = usePrivacy();

  if (!toasts.length) return null;

  const iconMap = {
    success: { Icon: CheckCircle2, ring: 'text-spatial-safe bg-spatial-safe/15 border border-spatial-safe/30' },
    warning: { Icon: AlertTriangle, ring: 'text-spatial-warn bg-spatial-warn/15 border border-spatial-warn/30' },
    info: { Icon: Info, ring: 'text-spatial-cyan bg-spatial-cyan/15 border border-spatial-cyan/30' },
  };

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="fixed bottom-5 right-5 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const { Icon, ring } = iconMap[toast.type] || iconMap.info;
        return (
          <div
            key={toast.id}
            role="status"
            className="glass-pill flex items-start gap-3 rounded-2xl p-3.5 shadow-glass transition-all duration-300"
          >
            <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${ring}`}>
              <Icon className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-spatial-text">{toast.title}</p>
              {toast.message && (
                <p className="mt-0.5 text-xs leading-relaxed text-spatial-muted">{toast.message}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 text-spatial-muted transition hover:bg-spatial-elevated hover:text-spatial-text focus:outline-none focus:ring-2 focus:ring-spatial-cyan"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
