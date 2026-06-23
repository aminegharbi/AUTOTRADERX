/** @type {import('tailwindcss').Config} */
module.exports = {
  // We use the data-theme attribute so each route group can opt-in:
  //   <div data-theme="light">  → clients / marketplace
  //   <div data-theme="dark">   → dealer dashboard
  // All semantic tokens below are CSS variables that adapt automatically.
  darkMode: ['selector', '[data-theme="dark"]'],
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: '1rem', sm: '1.25rem', lg: '2rem' },
      screens: { '2xl': '1400px' },
    },
    extend: {
      colors: {
        // ── Surfaces (semantic, theme-aware) ─────────────────────
        canvas:          'rgb(var(--canvas) / <alpha-value>)',
        surface:         'rgb(var(--surface) / <alpha-value>)',
        'surface-2':     'rgb(var(--surface-2) / <alpha-value>)',
        'surface-3':     'rgb(var(--surface-3) / <alpha-value>)',
        'surface-hover': 'rgb(var(--surface-hover) / <alpha-value>)',

        // ── Borders ─────────────────────────────────────────────
        border:          'rgb(var(--border) / <alpha-value>)',
        'border-strong': 'rgb(var(--border-strong) / <alpha-value>)',

        // ── Foreground ──────────────────────────────────────────
        fg:              'rgb(var(--fg) / <alpha-value>)',
        muted:           'rgb(var(--fg-muted) / <alpha-value>)',
        subtle:          'rgb(var(--fg-subtle) / <alpha-value>)',
        'fg-inverse':    'rgb(var(--fg-inverse) / <alpha-value>)',

        // ── Brand (stable across themes) ────────────────────────
        brand: {
          50: '#eef4ff', 100: '#dbe8ff', 200: '#b9d2ff', 300: '#8bb3ff',
          400: '#5588ff', 500: '#2f63f5', 600: '#1e48da', 700: '#1839b0',
          800: '#16308a', 900: '#152a6e',
        },
        gold: {
          300: '#fcd968', 400: '#f7c948', 500: '#e8b923', 600: '#c69a17',
        },
        success: '#16a34a',
        warning: '#d97706',
        danger:  '#dc2626',
        info:    '#2563eb',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.125rem',
        '3xl': '1.5rem',
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(85,136,255,0.25), 0 12px 32px -8px rgba(85,136,255,0.35)',
        soft: 'var(--shadow-soft)',
        card: 'var(--shadow-card)',
        pop:  'var(--shadow-pop)',
      },
      backgroundImage: {
        'grid-pattern':
          'linear-gradient(rgb(var(--border) / 0.6) 1px, transparent 1px), linear-gradient(90deg, rgb(var(--border) / 0.6) 1px, transparent 1px)',
        'radial-fade':
          'radial-gradient(60% 50% at 50% 0%, rgba(85,136,255,0.18) 0%, rgba(85,136,255,0) 100%)',
        'brand-gradient':
          'linear-gradient(135deg, #5588ff 0%, #2f63f5 60%, #1839b0 100%)',
        'gold-gradient':
          'linear-gradient(135deg, #f7c948 0%, #e8b923 60%, #c69a17 100%)',
      },
      keyframes: {
        'fade-in':       { '0%': { opacity: '0', transform: 'translateY(4px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        'slide-in-left': { '0%': { opacity: '0', transform: 'translateX(-12px)' }, '100%': { opacity: '1', transform: 'translateX(0)' } },
        'slide-up':      { '0%': { opacity: '0', transform: 'translateY(8px)' },  '100%': { opacity: '1', transform: 'translateY(0)' } },
        shimmer:         { '100%': { transform: 'translateX(100%)' } },
        'pulse-soft':    { '0%, 100%': { opacity: '1' }, '50%': { opacity: '0.6' } },
      },
      animation: {
        'fade-in':       'fade-in 220ms ease-out both',
        'slide-in-left': 'slide-in-left 220ms ease-out both',
        'slide-up':      'slide-up 240ms ease-out both',
        shimmer:         'shimmer 1.4s infinite',
        'pulse-soft':    'pulse-soft 2s ease-in-out infinite',
      },
      spacing: {
        'safe-top':    'env(safe-area-inset-top)',
        'safe-bottom': 'env(safe-area-inset-bottom)',
      },
    },
  },
  plugins: [],
};

