import type { Config } from 'tailwindcss'

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        /* Signature palette */
        navy: 'rgb(var(--tm-navy) / <alpha-value>)',
        cream: 'rgb(var(--tm-cream) / <alpha-value>)',
        bronze: 'rgb(var(--tm-bronze) / <alpha-value>)',
        'bronze-strong': 'rgb(var(--tm-bronze-strong) / <alpha-value>)',
        'bronze-light': 'rgb(var(--tm-bronze-light) / <alpha-value>)',
        slate: 'rgb(var(--tm-slate) / <alpha-value>)',
        /* Semantic tokens */
        bg: 'rgb(var(--tm-bg) / <alpha-value>)',
        surface: 'rgb(var(--tm-surface) / <alpha-value>)',
        raised: 'rgb(var(--tm-raised) / <alpha-value>)',
        line: 'rgb(var(--tm-line) / <alpha-value>)',
        ink: 'rgb(var(--tm-ink) / <alpha-value>)',
        'ink-secondary': 'rgb(var(--tm-ink-secondary) / <alpha-value>)',
        'ink-muted': 'rgb(var(--tm-ink-muted) / <alpha-value>)',
        primary: 'rgb(var(--tm-primary) / <alpha-value>)',
        'primary-strong': 'rgb(var(--tm-primary-strong) / <alpha-value>)',
        'primary-fg': 'rgb(var(--tm-primary-fg) / <alpha-value>)',
        'primary-soft': 'rgb(var(--tm-primary-soft) / <alpha-value>)',
        accent: 'rgb(var(--tm-accent) / <alpha-value>)',
        'accent-strong': 'rgb(var(--tm-accent-strong) / <alpha-value>)',
        success: 'rgb(var(--tm-success) / <alpha-value>)',
        warning: 'rgb(var(--tm-warning) / <alpha-value>)',
        danger: 'rgb(var(--tm-danger) / <alpha-value>)',
        sent: 'rgb(var(--tm-sent) / <alpha-value>)',
        wallpaper: 'rgb(var(--tm-wallpaper) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgb(21 40 64 / 0.05)',
        card: '0 2px 10px rgb(21 40 64 / 0.10)',
        pop: '0 6px 28px rgb(21 40 64 / 0.18)',
      },
      keyframes: {
        'scale-in': {
          from: { opacity: '0', transform: 'scale(0.96)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        wave: {
          '0%, 100%': { transform: 'scaleY(0.35)' },
          '50%': { transform: 'scaleY(1)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.55' },
        },
      },
      animation: {
        'scale-in': 'scale-in 0.18s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fade-in 0.25s ease both',
        wave: 'wave 1s ease-in-out infinite',
        'pulse-soft': 'pulse-soft 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
} satisfies Config
