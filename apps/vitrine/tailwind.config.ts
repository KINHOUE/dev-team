import type { Config } from 'tailwindcss';
import dsConfig from '@dev-team/design-system/tailwind';

// On réutilise la config Tailwind du design system (rôles sémantiques, spacing,
// typo, radius, ombres) et on complète :
// - `content` pour scanner l'app et les composants du design system ;
// - `fontFamily.serif` (Fraunces auto-hébergée, repli Georgia) pour les titres.
export default {
  ...dsConfig,
  content: [
    './index.html',
    './src/**/*.{ts,tsx}',
    './design-system/src/**/*.{ts,tsx}',
  ],
  theme: {
    ...dsConfig.theme,
    extend: {
      ...dsConfig.theme?.extend,
      fontFamily: {
        ...(dsConfig.theme?.extend?.fontFamily ?? {}),
        serif: ['Fraunces', 'Georgia', 'Times New Roman', 'serif'],
      },
    },
  },
} satisfies Config;
