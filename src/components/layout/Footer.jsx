import React from 'react';
import { ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-8 pb-6">
      <div className="glass-panel-subtle flex flex-col items-center justify-between gap-3 rounded-2xl px-5 py-3.5 text-xs text-spatial-muted sm:flex-row">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-spatial-cyan" aria-hidden="true" />
          <span className="font-bold tracking-wider text-spatial-text">PRIVACY SHIELD AI</span>
          <span className="hidden sm:inline">•</span>
          <span className="hidden sm:inline">Spatial Privacy Intelligence Command Center</span>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-spatial-cyan/25 bg-spatial-cyan/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-spatial-cyan">
          <span className="h-1.5 w-1.5 rounded-full bg-spatial-cyan" />
          <span>Frontend-Only • In-Memory Session • Zero Persistence</span>
        </div>
      </div>
    </footer>
  );
}
