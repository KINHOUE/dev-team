import { describe, expect, it } from 'vitest';
import { identity, products } from '../content/site';
import { formatFCFA } from '../lib/format';
import { buildGenericWhatsAppLink, buildTelLink, buildWhatsAppLink } from '../lib/whatsapp';
import { parseColor, shade, tint } from '../lib/color';

describe('liens WhatsApp et téléphone', () => {
  const derby = products.find((product) => product.id === 'derby-abidjan')!;

  it('construit un lien wa.me pré-rempli avec modèle et pointure', () => {
    const link = buildWhatsAppLink(derby, 42);
    expect(link.startsWith(`https://wa.me/${identity.whatsappNumber}?text=`)).toBe(true);
    const text = decodeURIComponent(link.split('text=')[1] ?? '');
    expect(text).toContain('Derby Abidjan');
    expect(text).toContain('pointure 42');
    expect(text).toContain('Cognac');
  });

  it('le lien change quand la pointure change', () => {
    expect(buildWhatsAppLink(derby, 42)).not.toBe(buildWhatsAppLink(derby, 43));
    expect(buildWhatsAppLink(derby, 42)).not.toBe(buildWhatsAppLink(derby));
  });

  it('fournit un lien générique et un lien téléphone', () => {
    const generic = buildGenericWhatsAppLink();
    expect(generic).toContain(`https://wa.me/${identity.whatsappNumber}?text=`);
    expect(decodeURIComponent(generic)).toContain('Bonjour Soleya');
    expect(buildTelLink()).toBe(`tel:${identity.phoneE164}`);
  });
});

describe('formatage et coloris', () => {
  it('formate les prix en FCFA avec espace des milliers', () => {
    expect(formatFCFA(28000)).toBe('28 000 FCFA');
    expect(formatFCFA(9500)).toBe('9 500 FCFA');
  });

  it('dérive des tons plus sombres et plus clairs sans couleur en dur', () => {
    const base = products[0]!.colorHex;
    const dark = parseColor(shade(base, 0.8));
    const light = parseColor(tint(base, 0.5));
    const original = parseColor(base);

    expect(dark.r).toBeLessThan(original.r);
    expect(dark.g).toBeLessThan(original.g);
    expect(dark.b).toBeLessThan(original.b);
    expect(light.r).toBeGreaterThan(original.r);
    expect(light.g).toBeGreaterThan(original.g);
    expect(light.b).toBeGreaterThan(original.b);

    expect(tint(base, 0)).toBe(base);
    expect(tint(base, 1)).toBe(shade(base, 10));
  });
});
