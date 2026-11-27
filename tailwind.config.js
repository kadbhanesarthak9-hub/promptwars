/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Manrope"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        spatial: {
          bg: 'rgb(var(--ch-bg-main) / <alpha-value>)',
          secondary: 'rgb(var(--ch-bg-secondary) / <alpha-value>)',
          panel: 'rgb(var(--ch-panel-bg) / <alpha-value>)',
          elevated: 'rgb(var(--ch-panel-elevated) / <alpha-value>)',
          border: 'rgb(var(--ch-border) / <alpha-value>)',
          cyan: 'rgb(var(--ch-cyan) / <alpha-value>)',
          blue: 'rgb(var(--ch-blue) / <alpha-value>)',
          ice: 'rgb(var(--ch-blue) / <alpha-value>)',
          text: 'rgb(var(--ch-text) / <alpha-value>)',
          muted: 'rgb(var(--ch-muted) / <alpha-value>)',
          warning: 'rgb(var(--ch-warning) / <alpha-value>)',
          warn: 'rgb(var(--ch-warning) / <alpha-value>)',
          critical: 'rgb(var(--ch-critical) / <alpha-value>)',
          danger: 'rgb(var(--ch-critical) / <alpha-value>)',
          safe: 'rgb(var(--ch-safe) / <alpha-value>)',
          onAccent: 'rgb(var(--ch-on-accent) / <alpha-value>)',
        },
        graphite: {
          950: '#06090C',
          900: '#0B1218',
          850: '#101B23',
          800: '#14222D',
          700: '#1D303B',
        },
        ice: {
          50: '#E6F0F4',
          100: '#D4E6EE',
          200: '#A9D3E0',
          300: '#7BC2D6',
          400: '#55D6E8',
          500: '#488097',
          600: '#2E6278',
        },
      },
      boxShadow: {
        glass: 'var(--glass-shadow)',
        'glass-sm': 'var(--glass-shadow-sm)',
        pill: 'var(--pill-shadow)',
        cyanGlow: 'var(--cyan-glow)',
      },
      borderRadius: {
        '3xl': '1.25rem',
        '4xl': '1.6rem',
      },
    },
  },
  plugins: [],
};
