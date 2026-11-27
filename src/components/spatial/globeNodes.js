/**
 * Deterministic spatial coordinate & telemetry mapper for Privacy Shield AI.
 * Maps actual in-memory session scans (zero fabricated external data) onto
 * orbital coordinates for both 3D WebGL and 2D Canvas fallback renderers.
 */

export const RISK_HEX = {
  High: '#F16B76',
  Medium: '#E8B65A',
  Low: '#4CD4A9',
  Cyan: '#55D6E8',
  Ice: '#488097',
};

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Checks whether the current browser environment supports WebGL rendering.
 */
export function detectWebGLSupport() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('experimental-webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

/**
 * Generates deterministic spherical coordinates (lat/lon in radians) and
 * HUD metadata for each active in-memory scan record.
 */
export function buildGlobeNodes(scans = [], severityColors = RISK_HEX) {
  if (!Array.isArray(scans) || scans.length === 0) {
    return [];
  }

  return scans.map((scan, index) => {
    const label = scan.documentName || scan.fileName || `Scan ${index + 1}`;
    const seed = hashString(`${scan.id || ''}:${label}:${index}`);
    // Distribute across golden-angle latitude bands weighted by deterministic hash
    const phiOffset = ((seed % 1000) / 1000 - 0.5) * 0.25;
    const lat = Math.asin(-0.68 + ((index + 0.5) / Math.max(scans.length, 1)) * 1.36) + phiOffset;
    const lon = ((index * 2.3999632 + (seed % 360) * (Math.PI / 180)) % (Math.PI * 2)) - Math.PI;

    const isRedacted = scan.status === 'Redacted' || scan.status === 'Protected';
    const color = isRedacted
      ? severityColors.Cyan
      : severityColors[scan.riskLevel] || severityColors.Low;

    const detections = Array.isArray(scan.detections) ? scan.detections : [];
    const selectedCount = detections.filter((d) => d.selected).length;

    return {
      id: scan.id,
      label,
      docType: scan.fileType || 'TEXT',
      riskLevel: scan.riskLevel || 'Low',
      status: scan.status || 'Detected',
      piiCount: scan.piiCount ?? detections.length,
      selectedCount,
      riskScore: scan.riskScore ?? 0,
      lat,
      lon,
      color,
      isRedacted,
    };
  });
}

/**
 * Converts latitude/longitude (radians) to 3D Cartesian coordinates on a sphere.
 */
export function latLonToCartesian(lat, lon, radius = 1) {
  const cosLat = Math.cos(lat);
  return {
    x: radius * cosLat * Math.cos(lon),
    y: radius * Math.sin(lat),
    z: radius * cosLat * Math.sin(lon),
  };
}
