import type { Config } from 'tailwindcss';
import {
  spacing,
  fontSize,
  fontWeight,
  fontFamily,
  radius,
  shadows,
  duration,
  easing,
  zIndex,
  breakpoints,
  focusRing,
  minTouchTarget,
} from './src/tokens';

/**
 * Config Tailwind du design system — consommée par apps/web.
 * Les couleurs exposées sont les RÔLES SÉMANTIQUES (variables CSS --ds-*),
 * jamais les échelles d'accent : un composant reste neutre vis-à-vis du thème,
 * et changer de thème (accent, mode clair/sombre) ne casse aucun composant.
 */
const cssVar = (name: string) => `rgb(var(${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: 'class',
  content: [
    './src/**/*.{ts,tsx}',
    '../../apps/web/src/**/*.{ts,tsx}',
    '../../apps/web/design.html',
  ],
  theme: {
    extend: {
      colors: {
        background: cssVar('--ds-background'),
        surface: cssVar('--ds-surface'),
        'surface-raised': cssVar('--ds-surface-raised'),
        text: cssVar('--ds-text'),
        'text-muted': cssVar('--ds-text-muted'),
        border: cssVar('--ds-border'),
        'border-strong': cssVar('--ds-border-strong'),
        accent: cssVar('--ds-accent'),
        'accent-hover': cssVar('--ds-accent-hover'),
        'accent-muted': cssVar('--ds-accent-muted'),
        'accent-soft': cssVar('--ds-accent-soft'),
        'accent-contrast': cssVar('--ds-accent-contrast'),
        success: cssVar('--ds-success'),
        'success-soft': cssVar('--ds-success-soft'),
        warning: cssVar('--ds-warning'),
        'warning-soft': cssVar('--ds-warning-soft'),
        danger: cssVar('--ds-danger'),
        'danger-soft': cssVar('--ds-danger-soft'),
        info: cssVar('--ds-info'),
        'info-soft': cssVar('--ds-info-soft'),
      },
      spacing: {
        ...spacing,
        /** Cible tactile minimale (44 px). */
        touch: `${minTouchTarget}px`,
      },
      minHeight: { touch: `${minTouchTarget}px` },
      minWidth: { touch: `${minTouchTarget}px` },
      fontSize: Object.fromEntries(
        Object.entries(fontSize).map(([k, v]) => [k, [v.size, v.lineHeight]]),
      ),
      fontWeight: Object.fromEntries(
        Object.entries(fontWeight).map(([k, v]) => [k, String(v)]),
      ),
      fontFamily: {
        sans: fontFamily.sans.join(', '),
        mono: fontFamily.mono.join(', '),
      },
      borderRadius: radius,
      boxShadow: {
        ...shadows,
        /** Anneau de focus réutilisable comme ombre. */
        focus: `0 0 0 ${focusRing.width}px rgb(var(--ds-accent) / 0.55)`,
      },
      transitionDuration: duration,
      transitionTimingFunction: easing,
      zIndex: Object.fromEntries(
        Object.entries(zIndex).map(([key, value]) => [key, String(value)]),
      ),
      screens: Object.fromEntries(
        Object.entries(breakpoints).map(([key, value]) => [key, `${value}px`]),
      ),
      keyframes: {
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'scale-in': {
          from: { opacity: '0', transform: 'scale(0.96)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in-right': {
          from: { opacity: '0', transform: 'translateX(16px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
      },
      animation: {
        'fade-in': `fade-in ${duration.base} ${easing.decelerate}`,
        'scale-in': `scale-in ${duration.base} ${easing.decelerate}`,
        'slide-up': `slide-up ${duration.base} ${easing.decelerate}`,
        'slide-in-right': `slide-in-right ${duration.slow} ${easing.decelerate}`,
      },
    },
  },
  plugins: [],
};

export default config;
