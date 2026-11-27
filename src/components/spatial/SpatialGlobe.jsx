import React, { Component, Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Globe2, Layers, ShieldAlert, ShieldCheck } from 'lucide-react';
import { usePrivacy } from '../../context/PrivacyContext';
import { getThemePalette } from '../../utils/themePalette';
import SpatialGlobeFallback from './SpatialGlobeFallback';
import LoadingSkeleton from '../ui/LoadingSkeleton';
import { buildGlobeNodes, detectWebGLSupport } from './globeNodes';

const LazySpatialGlobeWebGL = lazy(() => import('./SpatialGlobeWebGL'));

class GlobeErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

/**
 * SpatialGlobe centerpiece component.
 * Renders an interactive Three.js 3D WebGL spatial intelligence globe lazily,
 * with automatic fallback to an animated 2D Canvas renderer when WebGL is
 * unsupported, fails context initialization, or is toggled for inspection.
 */
export default function SpatialGlobe({
  scans = [],
  activeScanId,
  onSelectScan,
  heightClass = 'h-[340px] sm:h-[400px]',
}) {
  const { settings } = usePrivacy();
  const palette = useMemo(() => getThemePalette(settings.theme), [settings.theme]);
  const [webglAvailable, setWebglAvailable] = useState(true);
  const [forceFallback, setForceFallback] = useState(false);

  useEffect(() => {
    setWebglAvailable(detectWebGLSupport());
  }, []);

  const nodes = useMemo(() => buildGlobeNodes(scans, palette.severity), [scans, palette.severity]);
  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === activeScanId) || nodes[0] || null,
    [nodes, activeScanId]
  );

  const useWebGL = webglAvailable && !forceFallback;

  const fallbackElement = (
    <SpatialGlobeFallback
      scans={scans}
      selectedNodeId={selectedNode?.id}
      onSelectNode={onSelectScan}
      theme={settings.theme}
      heightClass={heightClass}
    />
  );

  return (
    <div className="relative flex flex-col gap-3">
      {/* Top HUD bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-spatial-cyan/35 bg-spatial-cyan/10 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-spatial-cyan">
            <Globe2 className="h-3 w-3" aria-hidden="true" />
            <span>{useWebGL ? '3D WebGL Telemetry' : '2D Spatial Fallback'}</span>
          </span>
          <span className="font-mono text-[11px] text-spatial-muted">
            {nodes.length} Active {nodes.length === 1 ? 'Node' : 'Nodes'}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setForceFallback((prev) => !prev)}
          disabled={!webglAvailable}
          title={
            webglAvailable
              ? 'Switch between 3D WebGL and 2D Canvas fallback visualization'
              : 'WebGL unavailable in this browser — using 2D Canvas fallback'
          }
          className="inline-flex items-center gap-1.5 rounded-full border border-spatial-border bg-spatial-elevated/80 px-2.5 py-1 text-[11px] font-medium text-spatial-muted transition hover:border-spatial-cyan/50 hover:text-spatial-cyan disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-spatial-cyan"
        >
          <Layers className="h-3 w-3" aria-hidden="true" />
          <span>{useWebGL ? '2D Mode' : webglAvailable ? '3D WebGL' : '2D Safe Mode'}</span>
        </button>
      </div>

      {/* Main globe viewport */}
      <div className="relative">
        {useWebGL ? (
          <GlobeErrorBoundary fallback={fallbackElement}>
            <Suspense fallback={<LoadingSkeleton variant="globe" />}>
              <LazySpatialGlobeWebGL
                scans={scans}
                selectedNodeId={selectedNode?.id}
                onSelectNode={onSelectScan}
                onWebGLFailure={() => setWebglAvailable(false)}
                theme={settings.theme}
                heightClass={heightClass}
              />
            </Suspense>
          </GlobeErrorBoundary>
        ) : (
          fallbackElement
        )}

        {/* Selected node HUD callout */}
        {selectedNode ? (
          <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-spatial-border/90 bg-spatial-bg/85 px-3 py-2 backdrop-blur-md">
            <div className="flex min-w-0 items-center gap-2">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: selectedNode.color }}
              />
              <p className="truncate text-xs font-semibold text-spatial-text">
                {selectedNode.label}
              </p>
              <span className="rounded bg-spatial-elevated px-1.5 py-0.5 font-mono text-[10px] text-spatial-muted">
                {selectedNode.docType}
              </span>
            </div>
            <div className="flex items-center gap-3 font-mono text-[11px]">
              <span className="text-spatial-muted">
                PII: <strong className="text-spatial-text">{selectedNode.piiCount}</strong>
              </span>
              <span
                className="inline-flex items-center gap-1 font-semibold"
                style={{ color: selectedNode.color }}
              >
                {selectedNode.isRedacted ? (
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {selectedNode.isRedacted ? 'Redacted' : `${selectedNode.riskLevel} Risk`}
              </span>
            </div>
          </div>
        ) : (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4 text-center">
            <div className="rounded-xl border border-spatial-border bg-spatial-bg/90 px-4 py-2.5 backdrop-blur-md">
              <p className="font-mono text-[11px] uppercase tracking-wider text-spatial-cyan">
                Orbital Buffer Clear
              </p>
              <p className="mt-0.5 text-xs text-spatial-muted">
                Scan a document in Scanner Bay to plot live in-memory telemetry nodes.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Keyboard-accessible node selector strip + Risk Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-spatial-muted">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-spatial-danger" /> High Risk
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-spatial-warn" /> Medium Risk
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-spatial-safe" /> Low Risk
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-spatial-cyan" /> Redacted
          </span>
        </div>

        {nodes.length > 0 && onSelectScan && (
          <div className="flex max-w-full items-center gap-1 overflow-x-auto pb-0.5">
            {nodes.slice(0, 6).map((n, idx) => (
              <button
                key={n.id}
                type="button"
                onClick={() => onSelectScan(n.id)}
                className={`rounded-md border px-2 py-0.5 font-mono text-[10px] transition focus:outline-none focus:ring-2 focus:ring-spatial-cyan ${
                  n.id === selectedNode?.id
                    ? 'border-spatial-cyan/60 bg-spatial-cyan/15 text-spatial-cyan'
                    : 'border-spatial-border bg-spatial-elevated/60 text-spatial-muted hover:text-spatial-text'
                }`}
              >
                N{idx + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
