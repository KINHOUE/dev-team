import { describe, expect, it } from 'vitest';
import { auditTheme, contrastRatio, summarizeContrast } from '@dev-team/design-system';
import { soleya, soleyaTheme } from '../theme';

const EXPECTED_ROLES = [
  'background',
  'surface',
  'surfaceRaised',
  'text',
  'textMuted',
  'border',
  'borderStrong',
  'accent',
  'accentHover',
  'accentMuted',
  'accentSoft',
  'accentContrast',
  'success',
  'successSoft',
  'warning',
  'warningSoft',
  'danger',
  'dangerSoft',
  'info',
  'infoSoft',
] as const;

describe('thème Soleya', () => {
  it('est résolu en mode sombre avec accent amber (thème « cockpit »)', () => {
    expect(soleyaTheme.name).toBe('soleya');
    expect(soleyaTheme.mode).toBe('dark');
    expect(soleyaTheme.accent).toBe('amber');
    expect(soleya.mode).toBe('dark');
    expect(soleya.tokens.accent).toBe(soleyaTheme.overrides?.accent);
    // Base bleu-nuit du Cockpit Hermes.
    expect(soleya.tokens.background.toLowerCase()).toBe('#0b0d17');
  });

  it('passe auditTheme sans aucun échec', () => {
    const checks = auditTheme(soleya.tokens);
    const summary = summarizeContrast(checks);
    expect(summary.total).toBe(13);
    expect(summary.failures, JSON.stringify(summary.failed, null, 2)).toBe(0);
    expect(checks.every((check) => check.pass)).toBe(true);
  });

  it('contraste borderStrong / surface >= 3', () => {
    expect(contrastRatio(soleya.tokens.borderStrong, soleya.tokens.surface)).toBeGreaterThanOrEqual(3);
  });

  it('contraste texte / surface et texte atténué / surface >= 4.5', () => {
    expect(contrastRatio(soleya.tokens.text, soleya.tokens.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(soleya.tokens.textMuted, soleya.tokens.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(soleya.tokens.accentContrast, soleya.tokens.accent)).toBeGreaterThanOrEqual(4.5);
  });

  it('définit tous les rôles sémantiques attendus', () => {
    for (const role of EXPECTED_ROLES) {
      expect(soleya.tokens[role], `rôle manquant : ${role}`).toMatch(/^#[0-9a-fA-F]{6}$/);
    }
    expect(Object.keys(soleya.tokens).sort()).toEqual([...EXPECTED_ROLES].sort());
  });

  it('génère les variables CSS --ds-* pour chaque rôle', () => {
    expect(Object.keys(soleya.cssVars)).toHaveLength(EXPECTED_ROLES.length);
    expect(soleya.cssVars['--ds-background']).toBeDefined();
    expect(soleya.cssVars['--ds-accent']).toBeDefined();
    expect(soleya.cssVars['--ds-accent']).toMatch(/^\d+ \d+ \d+$/);
  });
});
