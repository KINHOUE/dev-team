import { resolveTheme, type ThemeConfig } from '@dev-team/design-system';

/**
 * Thème Soleya — retail éditorial chaleureux (papier crème, encre profonde, terre cuite).
 * SEUL fichier autorisé à contenir les hex du thème avec src/content/site.ts (coloris produits).
 *
 * `ThemeProvider` attend une ThemeConfig (pas un ResolvedTheme) : on exporte donc
 * la config pour l'app, et le thème résolu pour les tests / l'audit de contraste.
 */
export const soleyaTheme: ThemeConfig = {
  name: 'soleya',
  mode: 'light',
  accent: 'amber',
  overrides: {
    background: '#F6F1E7',
    surface: '#FCF9F2',
    surfaceRaised: '#FFFFFF',
    text: '#1C1917',
    textMuted: '#5C5246',
    border: '#E4D9C5',
    borderStrong: '#6E6355',
    accent: '#B4451F',
    accentHover: '#963A1A',
    accentMuted: '#8A3415',
    accentSoft: '#F4DFD2',
    accentContrast: '#FFFFFF',
    success: '#2C7437',
    successSoft: '#DFF0E2',
    warning: '#8B5A0B',
    warningSoft: '#F7EBCB',
    danger: '#B3261E',
    dangerSoft: '#F6DAD7',
    info: '#2A5F8A',
    infoSoft: '#D9E7F2',
  },
};

// Résolu : utilisé par les tests et l'audit de contraste (ne pas passer au ThemeProvider).
export const soleya = resolveTheme(soleyaTheme);
