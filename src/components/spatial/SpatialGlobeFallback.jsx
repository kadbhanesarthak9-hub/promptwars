import React, { useEffect, useMemo, useRef } from 'react';
import { buildGlobeNodes, latLonToCartesian } from './globeNodes';
import { getThemePalette } from '../../utils/themePalette';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

/**
 * Graceful animated 2D HTML5 Canvas spatial globe fallback when WebGL is
 * unavailable, blocked, or toggled off. Shares identical node telemetry.
 */
export default function SpatialGlobeFallback({
  scans = [],
  selectedNodeId,
  onSelectNode,
  theme = 'graphite',
  heightClass = 'h-[340px] sm:h-[400px]',
}) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const prefersReduced = usePrefersReducedMotion();
  const isVisibleRef = useRef(true);
  const rotRef = useRef({ yaw: 0.4, pitch: 0.24, dragging: false, lastX: 0, lastY: 0 });
  const projectedRef = useRef([]);

  const palette = useMemo(() => getThemePalette(theme), [theme]);
  const nodes = useMemo(() => buildGlobeNodes(scans, palette.severity), [scans, palette.severity]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = Boolean(entries[0]?.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let animId = 0;
    let time = 0;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(240, Math.floor(rect.width * dpr));
      canvas.height = Math.max(240, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    updateSize();
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateSize) : null;
    if (resizeObserver) resizeObserver.observe(container);

    const rotatePoint = (p, yaw, pitch) => {
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const x1 = p.x * cosY - p.z * sinY;
      const z1 = p.x * sinY + p.z * cosY;

      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);
      const y2 = p.y * cosP - z1 * sinP;
      const z2 = p.y * sinP + z1 * cosP;

      return { x: x1, y: y2, z: z2 };
    };

    const drawFrame = () => {
      const rect = container.getBoundingClientRect();
      const w = rect.width || 360;
      const h = rect.height || 360;
      const cx = w / 2;
      const cy = h / 2;
      const radius = Math.min(w, h) * 0.36;

      ctx.clearRect(0, 0, w, h);

      const gColors = palette.globe;

      // Atmospheric halo
      const halo = ctx.createRadialGradient(cx, cy, radius * 0.55, cx, cy, radius * 1.35);
      halo.addColorStop(0, gColors.fallbackHaloInner);
      halo.addColorStop(0.6, gColors.fallbackHaloMid);
      halo.addColorStop(1, gColors.fallbackHaloOuter);
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.35, 0, Math.PI * 2);
      ctx.fill();

      // Core globe
      const core = ctx.createRadialGradient(cx - radius * 0.25, cy - radius * 0.25, radius * 0.15, cx, cy, radius);
      core.addColorStop(0, gColors.fallbackCoreInner);
      core.addColorStop(1, gColors.fallbackCoreOuter);
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();

      // Outer border ring
      ctx.strokeStyle = gColors.fallbackBorder;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      // Orbital ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.22);
      ctx.strokeStyle = gColors.fallbackOrbit;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 1.22, radius * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      const { yaw, pitch } = rotRef.current;

      // Latitude & longitude wireframe dots
      ctx.fillStyle = `rgba(${gColors.fallbackDotRgb}, 0.45)`;
      for (let latDeg = -60; latDeg <= 60; latDeg += 20) {
        const lat = (latDeg * Math.PI) / 180;
        for (let lonDeg = 0; lonDeg < 360; lonDeg += 15) {
          const lon = (lonDeg * Math.PI) / 180;
          const pt = rotatePoint(latLonToCartesian(lat, lon, radius), yaw, pitch);
          if (pt.z > -radius * 0.08) {
            const alpha = Math.max(0.14, ((pt.z + radius) / (2 * radius)) * 0.65);
            ctx.fillStyle = `rgba(${gColors.fallbackDotRgb}, ${alpha.toFixed(2)})`;
            ctx.fillRect(cx + pt.x - 0.9, cy - pt.y - 0.9, 1.8, 1.8);
          }
        }
      }

      // Compute projected node positions
      const projected = nodes.map((node) => {
        const pt = rotatePoint(latLonToCartesian(node.lat, node.lon, radius), yaw, pitch);
        return {
          ...node,
          px: cx + pt.x,
          py: cy - pt.y,
          pz: pt.z,
          visible: pt.z > -radius * 0.15,
        };
      });
      projectedRef.current = projected;

      // Draw arcs between adjacent visible nodes
      for (let i = 0; i < projected.length; i += 1) {
        const a = projected[i];
        const b = projected[(i + 1) % projected.length];
        if (!a || !b || a.id === b.id || (!a.visible && !b.visible)) continue;

        const midX = (a.px + b.px) / 2;
        const midY = (a.py + b.py) / 2;
        const ctrlX = cx + (midX - cx) * 1.28;
        const ctrlY = cy + (midY - cy) * 1.28;

        ctx.strokeStyle = gColors.fallbackArc;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(a.px, a.py);
        ctx.quadraticCurveTo(ctrlX, ctrlY, b.px, b.py);
        ctx.stroke();

        if (!prefersReduced) {
          const t = (time * 0.45 + i * 0.27) % 1;
          const inv = 1 - t;
          const px = inv * inv * a.px + 2 * inv * t * ctrlX + t * t * b.px;
          const py = inv * inv * a.py + 2 * inv * t * ctrlY + t * t * b.py;
          ctx.fillStyle = palette.cyan;
          ctx.beginPath();
          ctx.arc(px, py, 2.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw nodes sorted back-to-front
      [...projected]
        .sort((a, b) => a.pz - b.pz)
        .forEach((node) => {
          const isSelected = node.id === selectedNodeId;
          const depthFactor = (node.pz + radius) / (2 * radius);
          const opacity = node.visible ? Math.max(0.45, Math.min(1, depthFactor + 0.35)) : 0.18;
          const pulse = prefersReduced ? 1 : 1 + Math.sin(time * 2.5 + node.lon) * 0.2;

          ctx.save();
          ctx.globalAlpha = opacity;

          // Outer glow ring
          ctx.strokeStyle = node.color;
          ctx.lineWidth = isSelected ? 2 : 1.2;
          ctx.beginPath();
          ctx.arc(node.px, node.py, (isSelected ? 10 : 7) * pulse, 0, Math.PI * 2);
          ctx.stroke();

          // Inner core
          ctx.fillStyle = node.color;
          ctx.beginPath();
          ctx.arc(node.px, node.py, isSelected ? 4.5 : 3.2, 0, Math.PI * 2);
          ctx.fill();

          ctx.restore();
        });
    };

    const tick = () => {
      const pageVisible = typeof document === 'undefined' || document.visibilityState === 'visible';
      if (isVisibleRef.current && pageVisible && !prefersReduced) {
        if (!rotRef.current.dragging) {
          rotRef.current.yaw += 0.0045;
        }
        time += 0.016;
      }
      drawFrame();
      animId = requestAnimationFrame(tick);
    };

    if (prefersReduced) {
      drawFrame();
    } else {
      animId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(animId);
      if (resizeObserver) resizeObserver.disconnect();
    };
  }, [nodes, palette, prefersReduced, selectedNodeId]);

  const handlePointerDown = (e) => {
    rotRef.current.dragging = true;
    rotRef.current.lastX = e.clientX;
    rotRef.current.lastY = e.clientY;
  };

  const handlePointerMove = (e) => {
    if (!rotRef.current.dragging) return;
    const dx = e.clientX - rotRef.current.lastX;
    const dy = e.clientY - rotRef.current.lastY;
    rotRef.current.yaw += dx * 0.007;
    rotRef.current.pitch = Math.max(-0.75, Math.min(0.75, rotRef.current.pitch + dy * 0.006));
    rotRef.current.lastX = e.clientX;
    rotRef.current.lastY = e.clientY;
  };

  const handlePointerUp = (e) => {
    const moved =
      Math.abs(e.clientX - rotRef.current.lastX) + Math.abs(e.clientY - rotRef.current.lastY);
    rotRef.current.dragging = false;

    if (moved < 6 && onSelectNode && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const hit = projectedRef.current.find(
        (n) => n.visible && Math.hypot(n.px - x, n.py - y) <= 16
      );
      if (hit) onSelectNode(hit.id);
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden rounded-2xl border border-spatial-border/80 bg-spatial-bg/85 ${heightClass}`}
    >
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => {
          rotRef.current.dragging = false;
        }}
        aria-label="Interactive 2D spatial privacy network globe"
        className="h-full w-full cursor-grab active:cursor-grabbing"
      />
    </div>
  );
}
