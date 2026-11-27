import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Shield } from 'lucide-react';
import GlassPanel from './GlassPanel';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

export default function ScanProgress({
  progress = 68,
  stage = 'Scanning text segments in browser memory...',
}) {
  const containerRef = useRef(null);
  const prefersReduced = usePrefersReducedMotion();

  useGSAP(
    () => {
      if (prefersReduced) return;
      gsap.fromTo(
        '.ai-scan-beam',
        { yPercent: -20 },
        {
          yPercent: 460,
          duration: 1.4,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        }
      );
    },
    { scope: containerRef, dependencies: [prefersReduced] }
  );

  return (
    <div ref={containerRef}>
      <GlassPanel
        variant="strong"
        hudAccent
        className="relative flex flex-col items-center justify-center gap-5 overflow-hidden py-14 text-center"
      >
        <div
          aria-hidden="true"
          className="ai-scan-beam scanner-beam pointer-events-none absolute inset-x-0 top-0 h-14 opacity-80"
        />

        <div className="relative flex h-16 w-16 items-center justify-center">
          <span className="absolute inset-0 animate-ping rounded-full bg-spatial-cyan/25" />
          <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-spatial-cyan/45 bg-spatial-cyan/15 text-spatial-cyan shadow-cyanGlow">
            <Shield className="h-7 w-7 animate-pulse" aria-hidden="true" />
          </div>
        </div>

        <div className="relative z-10 space-y-1.5">
          <h3 className="text-base font-bold text-spatial-text">Running In-Browser Privacy Scan</h3>
          <p className="font-mono text-xs text-spatial-cyan/90">{stage}</p>
        </div>

        <div className="relative z-10 w-full max-w-md space-y-2">
          <div className="h-2.5 w-full overflow-hidden rounded-full border border-spatial-border bg-spatial-bg/85 p-0.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-spatial-blue via-spatial-cyan to-spatial-cyan/80 transition-all duration-300"
              style={{ width: `${Math.min(100, Math.max(8, progress))}%` }}
            />
          </div>
          <div className="flex justify-between font-mono text-[11px] font-semibold text-spatial-muted">
            <span>Zero-Persistence Memory Engine</span>
            <span className="text-spatial-cyan">{Math.round(progress)}%</span>
          </div>
        </div>
      </GlassPanel>
    </div>
  );
}
