import type { SemanticTokens } from './types';
import { contrastRatio } from './color';

/**
 * Contrôle de contraste WCAG 2.1 (ratio AA : 4.5 pour du texte,
 * 3.0 pour du texte large et les éléments d'interface).
 * Purement fonctionnel : utilisé par la galerie `/design` et les tests.
 */

export { parseHex, relativeLuminance, contrastRatio } from './color';

export type ContrastUsage = 'text' | 'large' | 'ui' | 'decorative';

export interface ContrastCheck {
  /** Libellé lisible du couple testé, ex. « Texte / surface ». */
  label: string;
  foreground: string;
  background: string;
  ratio: number;
  /** Seuil AA applicable. */
  min: number;
  usage: ContrastUsage;
  pass: boolean;
}

/**
 * Seuils : AA impose 4.5:1 pour du texte et 3:1 pour les éléments d'interface
 * (bordures de contrôles, indicateurs). Les séparateurs purement décoratifs ne
 * sont pas soumis au 3:1 (WCAG 1.4.11) : ils restent mesurés, à titre informatif.
 */
const THRESHOLDS: Record<ContrastUsage, number> = { text: 4.5, large: 3, ui: 3, decorative: 0 };

/** Couples rôle-texte / rôle-fond réellement utilisés par les composants. */
export function auditTheme(tokens: SemanticTokens): ContrastCheck[] {
  const checks: Array<[string, string, string, ContrastUsage]> = [
    ['Texte / fond', tokens.text, tokens.background, 'text'],
    ['Texte / surface', tokens.text, tokens.surface, 'text'],
    ['Texte atténué / surface', tokens.textMuted, tokens.surface, 'text'],
    ['Texte atténué / fond', tokens.textMuted, tokens.background, 'text'],
    ['Texte sur accent', tokens.accentContrast, tokens.accent, 'text'],
    ['Accent atténué / surface', tokens.accentMuted, tokens.surface, 'text'],
    ['Danger / surface', tokens.danger, tokens.surface, 'text'],
    ['Succès / surface', tokens.success, tokens.surface, 'text'],
    ['Alerte / surface', tokens.warning, tokens.surface, 'text'],
    ['Info / surface', tokens.info, tokens.surface, 'text'],
    ['Texte / accent doux', tokens.text, tokens.accentSoft, 'text'],
    ['Séparateur / surface', tokens.border, tokens.surface, 'decorative'],
    ['Bordure de contrôle / surface', tokens.borderStrong, tokens.surface, 'ui'],
    ['Accent atténué / surface (UI)', tokens.accentMuted, tokens.surface, 'ui'],
  ];

  return checks.map(([label, fg, bg, usage]) => {
    const ratio = contrastRatio(fg, bg);
    const min = THRESHOLDS[usage];
    return {
      label,
      foreground: fg,
      background: bg,
      ratio: Math.round(ratio * 100) / 100,
      min,
      usage,
      pass: ratio >= min,
    };
  });
}

/**
 * Résumé : ne compte que les contrôles soumis à un seuil AA
 * (les séparateurs décoratifs sont mesurés mais jamais « en échec »).
 */
export function summarizeContrast(checks: ContrastCheck[]) {
  const required = checks.filter((check) => check.usage !== 'decorative');
  const failures = required.filter((check) => !check.pass);
  return { total: required.length, failures: failures.length, failed: failures };
}
