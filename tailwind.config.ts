import type { Config } from 'tailwindcss'

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'rgb(var(--tm-bg) / <alpha-value>)',
        surface: 'rgb(var(--tm-surface) / <alpha-value>)',
        raised: 'rgb(var(--tm-raised) / <alpha-value>)',
        sunken: 'rgb(var(--tm-sunken) / <alpha-value>)',
        line: 'rgb(var(--tm-line) / <alpha-value>)',
        ink: 'rgb(var(--tm-ink) / <alpha-value>)',
        'ink-secondary': 'rgb(var(--tm-ink-secondary) / <alpha-value>)',
        'ink-muted': 'rgb(var(--tm-ink-muted) / <alpha-value>)',
        primary: 'rgb(var(--tm-primary) / <alpha-value>)',
        'primary-strong': 'rgb(var(--tm-primary-strong) / <alpha-value>)',
        'primary-fg': 'rgb(var(--tm-primary-fg) / <alpha-value>)',
        accent: 'rgb(var(--tm-accent) / <alpha-value>)',
        success: 'rgb(var(--tm-success) / <alpha-value>)',
        warning: 'rgb(var(--tm-warning) / <alpha-value>)',
        danger: 'rgb(var(--tm-danger) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgb(15 23 42 / 0.04), 0 8px 24px -12px rgb(15 23 42 / 0.10)',
        card: '0 1px 2px rgb(15 23 42 / 0.05), 0 12px 32px -16px rgb(15 23 42 / 0.12)',
        glow: '0 0 0 1px rgb(99 102 241 / 0.14), 0 12px 40px -12px rgb(99 102 241 / 0.45)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(10px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'slide-in-right': {
          from: { opacity: '0', transform: 'translateX(16px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        'scale-in': {
          from: { opacity: '0', transform: 'scale(0.96)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        wave: {
          '0%, 100%': { transform: 'scaleY(0.35)' },
          '50%': { transform: 'scaleY(1)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.55' },
        },
        'gradient-x': {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.45s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fade-in 0.4s ease both',
        'slide-in-right': 'slide-in-right 0.4s cubic-bezier(0.22, 1, 0.36, 1) both',
        'scale-in': 'scale-in 0.3s cubic-bezier(0.22, 1, 0.36, 1) both',
        wave: 'wave 1s ease-in-out infinite',
        'pulse-soft': 'pulse-soft 2.2s ease-in-out infinite',
        'gradient-x': 'gradient-x 8s ease infinite',
        float: 'float 7s ease-in-out infinite',
      },
    },
  },
  plugins: [],
} satisfies Config
