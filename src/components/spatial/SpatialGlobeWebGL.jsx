import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { buildGlobeNodes, latLonToCartesian } from './globeNodes';
import { getThemePalette } from '../../utils/themePalette';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

/**
 * Lazy-loaded Three.js WebGL interactive spatial intelligence globe.
 * Plots in-memory scan nodes, risk-colored markers, and telemetry arcs without
 * blocking scroll or transmitting data outside the browser.
 */
export default function SpatialGlobeWebGL({
  scans = [],
  selectedNodeId,
  onSelectNode,
  onWebGLFailure,
  theme = 'graphite',
  heightClass = 'h-[340px] sm:h-[400px]',
}) {
  const containerRef = useRef(null);
  const prefersReduced = usePrefersReducedMotion();
  const isVisibleRef = useRef(true);
  const dragStateRef = useRef({
    dragging: false,
    lastX: 0,
    lastY: 0,
    targetYaw: 0.45,
    targetPitch: 0.2,
    currentYaw: 0.45,
    currentPitch: 0.2,
    downX: 0,
    downY: 0,
  });

  const palette = useMemo(() => getThemePalette(theme), [theme]);
  const nodes = useMemo(() => buildGlobeNodes(scans, palette.severity), [scans, palette.severity]);
  const onSelectRef = useRef(onSelectNode);
  const onFailureRef = useRef(onWebGLFailure);
  onSelectRef.current = onSelectNode;
  onFailureRef.current = onWebGLFailure;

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
    const container = containerRef.current;
    if (!container) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      onFailureRef.current?.();
      return undefined;
    }

    const width = Math.max(container.clientWidth || 360, 240);
    const height = Math.max(container.clientHeight || 360, 240);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);

    const domElement = renderer.domElement;
    domElement.style.width = '100%';
    domElement.style.height = '100%';
    domElement.style.display = 'block';
    domElement.style.touchAction = 'pan-y';
    container.innerHTML = '';
    container.appendChild(domElement);

    const handleContextLost = (event) => {
      event.preventDefault();
      onFailureRef.current?.();
    };
    domElement.addEventListener('webglcontextlost', handleContextLost);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0, 4.1);

    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    const GLOBE_RADIUS = 1.25;

    const gColors = palette.globe;

    // 1. Core sphere
    const coreGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 0.985, 48, 36);
    const coreMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(gColors.coreHex),
      transparent: true,
      opacity: palette.isLight ? 0.92 : 0.94,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    globeGroup.add(coreMesh);

    // 2. Wireframe geodesic cage
    const wireGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 24, 18);
    const wireMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(gColors.wireHex),
      wireframe: true,
      transparent: true,
      opacity: gColors.wireOpacity,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    globeGroup.add(wireMesh);

    // 3. Atmospheric rim shell
    const haloGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.11, 36, 28);
    const haloMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(gColors.haloHex),
      transparent: true,
      opacity: gColors.haloOpacity,
      side: THREE.BackSide,
    });
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    scene.add(haloMesh);

    // 4. Orbital satellite telemetry ring
    const ringGeo = new THREE.TorusGeometry(GLOBE_RADIUS * 1.28, 0.005, 8, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(gColors.ringHex),
      transparent: true,
      opacity: 0.38,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI * 0.42;
    ringMesh.rotation.y = -0.28;
    globeGroup.add(ringMesh);

    // 5. Fibonacci surface dot matrix
    const dotCount = 520;
    const dotPositions = new Float32Array(dotCount * 3);
    const goldenRatio = (1 + Math.sqrt(5)) / 2;
    for (let i = 0; i < dotCount; i += 1) {
      const theta = (2 * Math.PI * i) / goldenRatio;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / dotCount);
      dotPositions[i * 3] = GLOBE_RADIUS * 1.004 * Math.sin(phi) * Math.cos(theta);
      dotPositions[i * 3 + 1] = GLOBE_RADIUS * 1.004 * Math.cos(phi);
      dotPositions[i * 3 + 2] = GLOBE_RADIUS * 1.004 * Math.sin(phi) * Math.sin(theta);
    }
    const dotGeo = new THREE.BufferGeometry();
    dotGeo.setAttribute('position', new THREE.BufferAttribute(dotPositions, 3));
    const dotMat = new THREE.PointsMaterial({
      color: new THREE.Color(gColors.dotHex),
      size: 0.018,
      transparent: true,
      opacity: 0.55,
    });
    const dotPoints = new THREE.Points(dotGeo, dotMat);
    globeGroup.add(dotPoints);

    // 6. Plot actual session scan nodes + connecting arcs
    const nodeMeshes = [];
    const pulseRings = [];
    const arcPulses = [];

    const nodePositions3D = nodes.map((node) => {
      const c = latLonToCartesian(node.lat, node.lon, GLOBE_RADIUS * 1.025);
      return new THREE.Vector3(c.x, c.y, c.z);
    });

    nodes.forEach((node, idx) => {
      const pos = nodePositions3D[idx];
      const isSelected = node.id === selectedNodeId;
      const color = new THREE.Color(node.color);

      const markerGeo = new THREE.SphereGeometry(isSelected ? 0.048 : 0.034, 16, 16);
      const markerMat = new THREE.MeshBasicMaterial({ color });
      const marker = new THREE.Mesh(markerGeo, markerMat);
      marker.position.copy(pos);
      marker.userData = { nodeId: node.id };
      globeGroup.add(marker);
      nodeMeshes.push(marker);

      const auraGeo = new THREE.RingGeometry(0.052, 0.068, 24);
      const auraMat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: isSelected ? 0.9 : 0.55,
        side: THREE.DoubleSide,
      });
      const aura = new THREE.Mesh(auraGeo, auraMat);
      aura.position.copy(pos);
      aura.lookAt(pos.clone().multiplyScalar(2));
      globeGroup.add(aura);
      pulseRings.push({ mesh: aura, phase: idx * 0.7, baseScale: isSelected ? 1.25 : 1 });
    });

    // Great-circle telemetry arcs between sequential session scan nodes
    for (let i = 0; i < nodePositions3D.length; i += 1) {
      const start = nodePositions3D[i];
      const end = nodePositions3D[(i + 1) % nodePositions3D.length];
      if (!start || !end || nodePositions3D.length < 2) continue;

      const mid = start
        .clone()
        .add(end)
        .multiplyScalar(0.5)
        .normalize()
        .multiplyScalar(GLOBE_RADIUS * 1.38);

      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const arcPoints = curve.getPoints(36);
      const arcGeo = new THREE.BufferGeometry().setFromPoints(arcPoints);
      const arcMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(gColors.arcHex),
        transparent: true,
        opacity: 0.35,
      });
      const arcLine = new THREE.Line(arcGeo, arcMat);
      globeGroup.add(arcLine);

      const packetGeo = new THREE.SphereGeometry(0.02, 10, 10);
      const packetMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(gColors.packetHex) });
      const packet = new THREE.Mesh(packetGeo, packetMat);
      globeGroup.add(packet);
      arcPulses.push({ curve, mesh: packet, offset: i * 0.23 });
    }

    // Raycaster for node click selection
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const handlePointerDown = (e) => {
      const st = dragStateRef.current;
      st.dragging = true;
      st.lastX = e.clientX;
      st.lastY = e.clientY;
      st.downX = e.clientX;
      st.downY = e.clientY;
    };

    const handlePointerMove = (e) => {
      const st = dragStateRef.current;
      if (!st.dragging) return;
      const dx = e.clientX - st.lastX;
      const dy = e.clientY - st.lastY;
      st.targetYaw += dx * 0.008;
      st.targetPitch = Math.max(-0.7, Math.min(0.7, st.targetPitch + dy * 0.006));
      st.lastX = e.clientX;
      st.lastY = e.clientY;
    };

    const handlePointerUp = (e) => {
      const st = dragStateRef.current;
      st.dragging = false;
      const moveDist = Math.abs(e.clientX - st.downX) + Math.abs(e.clientY - st.downY);
      if (moveDist < 6 && nodeMeshes.length > 0 && onSelectRef.current) {
        const rect = domElement.getBoundingClientRect();
        pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(nodeMeshes, false);
        if (hits.length > 0 && hits[0].object?.userData?.nodeId) {
          onSelectRef.current(hits[0].object.userData.nodeId);
        }
      }
    };

    domElement.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth || 360, 240);
      const h = Math.max(container.clientHeight || 360, 240);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    if (resizeObserver) resizeObserver.observe(container);

    let animId = 0;
    let elapsed = 0;

    const renderScene = () => {
      const st = dragStateRef.current;
      if (!prefersReduced && isVisibleRef.current && document.visibilityState === 'visible') {
        if (!st.dragging) {
          st.targetYaw += 0.0032;
        }
        elapsed += 0.016;
      }

      st.currentYaw += (st.targetYaw - st.currentYaw) * 0.12;
      st.currentPitch += (st.targetPitch - st.currentPitch) * 0.12;
      globeGroup.rotation.y = st.currentYaw;
      globeGroup.rotation.x = st.currentPitch;

      if (!prefersReduced) {
        ringMesh.rotation.z = elapsed * 0.18;
        pulseRings.forEach(({ mesh, phase, baseScale }) => {
          const s = baseScale * (1 + Math.sin(elapsed * 2.4 + phase) * 0.16);
          mesh.scale.set(s, s, 1);
        });
        arcPulses.forEach(({ curve, mesh, offset }) => {
          const t = (elapsed * 0.24 + offset) % 1;
          mesh.position.copy(curve.getPointAt(t));
        });
      }

      renderer.render(scene, camera);
      if (!prefersReduced) {
        animId = requestAnimationFrame(renderScene);
      }
    };

    renderScene();

    return () => {
      cancelAnimationFrame(animId);
      domElement.removeEventListener('webglcontextlost', handleContextLost);
      domElement.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      if (resizeObserver) resizeObserver.disconnect();

      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
      if (domElement.parentNode === container) {
        container.removeChild(domElement);
      }
    };
  }, [nodes, palette, prefersReduced, selectedNodeId]);

  return (
    <div
      ref={containerRef}
      aria-label="Interactive 3D spatial privacy network globe"
      className={`relative w-full cursor-grab overflow-hidden rounded-2xl border border-spatial-border/80 bg-spatial-bg/75 active:cursor-grabbing ${heightClass}`}
    />
  );
}
