import type { Config } from 'tailwindcss';
import dsConfig from '@dev-team/design-system/tailwind';

// On réutilise la config Tailwind du design system (spacing, typo, radius, ombres)
// et on complète :
// - `content` pour scanner l'app et les composants du design system ;
// - `fontFamily.serif` (Fraunces auto-hébergée, repli Georgia) pour les titres.
//
// Tailwind 4 : les couleurs sémantiques (rôles --ds-*) sont déclarées en
// `@theme inline` dans src/index.css. Les couleurs JS `rgb(var(--ds-x) / <alpha-value>)`
// perdent leurs modificateurs d'opacité en v4 (`bg-surface/80` → alpha 1) : on les neutralise
// ici (`colors: {}`), sans toucher au config partagé du design system (encore consommé par apps/web en v3).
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
      colors: {},
      fontFamily: {
        ...(dsConfig.theme?.extend?.fontFamily ?? {}),
        serif: ['Fraunces', 'Georgia', 'Times New Roman', 'serif'],
      },
    },
  },
} satisfies Config;
