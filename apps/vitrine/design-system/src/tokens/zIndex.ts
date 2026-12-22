/**
 * Piles d'empilement — une seule échelle pour toute l'application.
 * Ne jamais écrire z-index en dur dans un écran : utiliser ces rôles.
 */
export const zIndex = {
  base: 0,
  raised: 10,
  sticky: 20,
  overlay: 40,
  modal: 50,
  popover: 60,
  toast: 70,
  tooltip: 80,
} as const;

export type ZIndexRole = keyof typeof zIndex;
