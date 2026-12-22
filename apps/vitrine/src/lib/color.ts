/**
 * Utilitaires de manipulation de coloris (aucune couleur en dur ici :
 * tout est dérivé du hex reçu en paramètre — le coloris du produit).
 */

export interface Rgb {
  r: number;
  g: number;
  b: number;
}

function clamp(channel: number): number {
  return Math.max(0, Math.min(255, Math.round(channel)));
}

export function parseColor(hex: string): Rgb {
  let h = hex.replace('#', '').trim();
  if (h.length === 3) {
    h = h
      .split('')
      .map((c) => c + c)
      .join('');
  }
  const n = parseInt(h, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export function toHex({ r, g, b }: Rgb): string {
  return (
    '#' +
    [r, g, b]
      .map((c) => clamp(c).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

/** Assombrit (factor < 1) ou éclaircit (factor > 1) un coloris. */
export function shade(hex: string, factor: number): string {
  const { r, g, b } = parseColor(hex);
  return toHex({ r: r * factor, g: g * factor, b: b * factor });
}

/** Rapproche un coloris du blanc (amount entre 0 et 1). */
export function tint(hex: string, amount: number): string {
  const { r, g, b } = parseColor(hex);
  const t = Math.max(0, Math.min(1, amount));
  return toHex({
    r: r + (255 - r) * t,
    g: g + (255 - g) * t,
    b: b + (255 - b) * t,
  });
}
