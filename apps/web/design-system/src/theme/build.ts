import { accentScales, type ColorScale } from '../tokens/colors';
import { presets } from './presets';
import { contrastRatio } from './color';
import type { Mode, ResolvedTheme, SemanticTokens, ThemeConfig } from './types';

/** Nuances d'accent utilisables derrière du texte blanc (du plus vif au plus sombre). */
type Shade = 600 | 700 | 800 | 900 | 950;
const ACCENT_SHADES: Shade[] = [600, 700, 800, 900];

/**
 * Choisit la nuance d'accent la plus vive garantissant 4.5:1 avec du texte blanc.
 * Indigo, violet, bleu et rose passent en 600 ; cyan, émeraude et ambre exigent 700.
 */
function pickShade(accent: ColorScale): Shade {
  return ACCENT_SHADES.find((shade) => contrastRatio('#ffffff', accent[shade]) >= 4.5) ?? 900;
}

/** Nuance de survol : un cran plus sombre, donc jamais moins contrastée. */
function nextShade(shade: Shade): Shade {
  const index = ACCENT_SHADES.indexOf(shade);
  return ACCENT_SHADES[Math.min(index + 1, ACCENT_SHADES.length - 1)] ?? 900;
}

/** Construit les rôles sémantiques depuis une échelle d'accent + un mode. */
export function buildSemantic(accent: ColorScale, mode: Mode): SemanticTokens {
  const d = mode === 'dark';
  const shade = pickShade(accent);
  const hover = nextShade(shade);

  return {
    background: d ? '#09090b' : '#fafafa',
    surface: d ? '#18181b' : '#ffffff',
    surfaceRaised: d ? '#1f1f23' : '#ffffff',
    text: d ? '#f4f4f5' : '#18181b',
    textMuted: d ? '#a1a1aa' : '#71717a',
    border: d ? '#27272a' : '#e4e4e7',
    // Bordure de contrôle : doit atteindre 3:1 sur la surface (WCAG 1.4.11).
    borderStrong: '#71717a',
    // L'accent des zones cliquables est assombri juste assez pour que le texte
    // blanc atteigne 4.5:1 ; sa version claire reste disponible via accentMuted.
    accent: accent[shade],
    accentHover: accent[hover],
    accentMuted: accent[d ? 300 : 700],
    accentSoft: accent[d ? 950 : 100],
    accentContrast: '#ffffff',
    success: d ? '#22c55e' : '#15803d',
    successSoft: d ? '#052e16' : '#dcfce7',
    warning: d ? '#f59e0b' : '#b45309',
    warningSoft: d ? '#451a03' : '#fef3c7',
    danger: d ? '#ef4444' : '#dc2626',
    dangerSoft: d ? '#450a0a' : '#fee2e2',
    info: d ? '#3b82f6' : '#2563eb',
    infoSoft: d ? '#172554' : '#dbeafe',
  };
}

/** Mapping rôle sémantique → nom de variable CSS. */
const VAR_MAP: Record<keyof SemanticTokens, string> = {
  background: '--ds-background',
  surface: '--ds-surface',
  surfaceRaised: '--ds-surface-raised',
  text: '--ds-text',
  textMuted: '--ds-text-muted',
  border: '--ds-border',
  borderStrong: '--ds-border-strong',
  accent: '--ds-accent',
  accentHover: '--ds-accent-hover',
  accentMuted: '--ds-accent-muted',
  accentSoft: '--ds-accent-soft',
  accentContrast: '--ds-accent-contrast',
  success: '--ds-success',
  successSoft: '--ds-success-soft',
  warning: '--ds-warning',
  warningSoft: '--ds-warning-soft',
  danger: '--ds-danger',
  dangerSoft: '--ds-danger-soft',
  info: '--ds-info',
  infoSoft: '--ds-info-soft',
};

/** '#aabbcc' → '170 187 204' (format attendu par rgb(var(--x) / alpha)). */
export function hexToRgb(hex: string): string {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `${r} ${g} ${b}`;
}

export function toCssVars(tokens: SemanticTokens): Record<string, string> {
  const out: Record<string, string> = {};
  (Object.keys(VAR_MAP) as Array<keyof SemanticTokens>).forEach((key) => {
    out[VAR_MAP[key]] = hexToRgb(tokens[key]);
  });
  return out;
}

/**
 * Résout un thème depuis un nom de préset ('dark', 'ocean', ...) ou une
 * configuration custom (mode + accent + surcharges).
 */
export function resolveTheme(input: string | ThemeConfig): ResolvedTheme {
  if (typeof input === 'string') {
    const preset = presets[input];
    if (!preset) {
      throw new Error(
        `Thème inconnu « ${input} ». Disponibles : ${Object.keys(presets).join(', ')}.`,
      );
    }
    return resolveTheme(preset);
  }

  const { name, mode, accent, overrides } = input;
  const scale = accentScales[accent];
  if (!scale) {
    throw new Error(`Accent inconnu « ${accent} ». Disponibles : ${Object.keys(accentScales).join(', ')}.`);
  }

  const tokens: SemanticTokens = { ...buildSemantic(scale, mode), ...overrides };
  return { name, mode, tokens, cssVars: toCssVars(tokens) };
}

/** Thèmes prêts à l'emploi (pratique pour React Native, sans provider). */
export const dark = resolveTheme('dark');
export const light = resolveTheme('light');
