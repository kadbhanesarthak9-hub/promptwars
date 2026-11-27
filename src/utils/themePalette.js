/**
 * Centralized JS palette resolver for Canvas, SVG, Recharts, and Three.js views.
 * Keeps Light Mode and Dark Mode synchronized with CSS custom properties in glassTheme.css.
 */
export function isLightTheme(theme) {
  return theme === 'light';
}

export function getThemePalette(theme) {
  if (isLightTheme(theme)) {
    return {
      isLight: true,
      bg: '#F4F7FB',
      secondary: '#EAF0F6',
      panel: '#FFFFFF',
      border: '#CBD5E1',
      cyan: '#0284C7',
      blue: '#0891B2',
      text: '#0F172A',
      muted: '#475569',
      gridStroke: 'rgba(100, 116, 139, 0.22)',
      polarGridStroke: 'rgba(100, 116, 139, 0.26)',
      severity: {
        High: '#DC2626',
        Medium: '#D97706',
        Low: '#059669',
        Cyan: '#0284C7',
        Ice: '#0891B2',
      },
      globe: {
        coreHex: '#DCE8F3',
        wireHex: '#94B2CC',
        wireOpacity: 0.62,
        haloHex: '#0284C7',
        haloOpacity: 0.08,
        ringHex: '#0891B2',
        dotHex: '#0284C7',
        arcHex: '#0284C7',
        packetHex: '#0F172A',
        fallbackHaloInner: 'rgba(2, 132, 199, 0.16)',
        fallbackHaloMid: 'rgba(8, 145, 178, 0.06)',
        fallbackHaloOuter: 'rgba(244, 247, 251, 0)',
        fallbackCoreInner: 'rgba(255, 255, 255, 0.96)',
        fallbackCoreOuter: 'rgba(220, 232, 243, 0.98)',
        fallbackBorder: 'rgba(2, 132, 199, 0.45)',
        fallbackOrbit: 'rgba(8, 145, 178, 0.4)',
        fallbackDotRgb: '2, 132, 199',
        fallbackArc: 'rgba(2, 132, 199, 0.36)',
      },
      radar: {
        fieldInnerOpacity: '0.14',
        fieldOuterColor: '#F4F7FB',
        ringStroke: '#CBD5E1',
        sweepColor: '#0284C7',
      },
    };
  }

  return {
    isLight: false,
    bg: '#06090C',
    secondary: '#0B1218',
    panel: '#101B23',
    border: '#1D303B',
    cyan: '#55D6E8',
    blue: '#488097',
    text: '#E6F0F4',
    muted: '#8295A0',
    gridStroke: 'rgba(130, 149, 160, 0.16)',
    polarGridStroke: 'rgba(130, 149, 160, 0.25)',
    severity: {
      High: '#F16B76',
      Medium: '#E8B65A',
      Low: '#4CD4A9',
      Cyan: '#55D6E8',
      Ice: '#488097',
    },
    globe: {
      coreHex: '#081016',
      wireHex: '#1D303B',
      wireOpacity: 0.55,
      haloHex: '#55D6E8',
      haloOpacity: 0.08,
      ringHex: '#488097',
      dotHex: '#55D6E8',
      arcHex: '#55D6E8',
      packetHex: '#E6F0F4',
      fallbackHaloInner: 'rgba(85, 214, 232, 0.14)',
      fallbackHaloMid: 'rgba(72, 128, 151, 0.06)',
      fallbackHaloOuter: 'rgba(6, 9, 12, 0)',
      fallbackCoreInner: 'rgba(16, 27, 35, 0.96)',
      fallbackCoreOuter: 'rgba(6, 9, 12, 0.98)',
      fallbackBorder: 'rgba(85, 214, 232, 0.35)',
      fallbackOrbit: 'rgba(72, 128, 151, 0.28)',
      fallbackDotRgb: '85, 214, 232',
      fallbackArc: 'rgba(85, 214, 232, 0.28)',
    },
    radar: {
      fieldInnerOpacity: '0.16',
      fieldOuterColor: '#06090C',
      ringStroke: '#1D303B',
      sweepColor: '#55D6E8',
    },
  };
}
