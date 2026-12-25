import { resolveTheme, type ThemeConfig } from '@dev-team/design-system';

/**
 * Thème Soleya — « cockpit » sombre : bleu-nuit profond, cartes en dégradé
 * vertical, accent terre cuite lumineux (la marque reste chaude).
 * Inspiré du Cockpit Hermes (fond #0B0D17, cartes #12141F / #171A28, accent vif).
 * SEUL fichier autorisé à contenir les hex du thème avec src/content/site.ts
 * (coloris produits). Les composants consomment les rôles sémantiques.
 *
 * `ThemeProvider` attend une ThemeConfig (pas un ResolvedTheme) : on exporte donc
 * la config pour l'app, et le thème résolu pour les tests / l'audit de contraste.
 */
export const soleyaTheme: ThemeConfig = {
  name: 'soleya',
  mode: 'dark',
  accent: 'amber',
  overrides: {
    background: '#0B0D17',
    surface: '#12141F',
    surfaceRaised: '#171A28',
    text: '#F4F4F5',
    textMuted: '#98A2B8',
    border: '#232A3B',
    borderStrong: '#6B7590',
    // Terre cuite lisible sur fond sombre, texte blanc à 4.6:1 (AA).
    accent: '#CC4A1B',
    accentHover: '#B04015',
    // Version claire de l'accent : sur-titres, icônes, mises en avant (10.5:1).
    accentMuted: '#FFB38A',
    // Fond teinté sombre (pastilles, zones d'info) — texte clair à 15:1.
    accentSoft: '#2B1A12',
    accentContrast: '#FFFFFF',
    success: '#4ADE80',
    successSoft: '#0F2A1A',
    warning: '#F59E0B',
    warningSoft: '#2E2008',
    danger: '#F87171',
    dangerSoft: '#2E1414',
    info: '#38BDF8',
    infoSoft: '#0E2233',
  },
};

// Résolu : utilisé par les tests et l'audit de contraste (ne pas passer au ThemeProvider).
export const soleya = resolveTheme(soleyaTheme);
