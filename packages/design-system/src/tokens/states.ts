/**
 * États d'interaction — valeurs uniques pour hover / active / disabled / focus.
 * Elles évitent que chaque composant réinvente son opacité ou son anneau.
 */
export const states = {
  /** Opacité d'un élément désactivé. */
  disabledOpacity: 0.5,
  /** Voile d'accent ajouté au survol (sur un fond déjà teinté). */
  hoverOverlay: 0.08,
  /** Voile d'accent à l'appui / sélection. */
  activeOverlay: 0.12,
} as const;

/** Anneau de focus clavier : 2 px, décalé de 2 px du bord. */
export const focusRing = {
  width: 2,
  offset: 2,
  /** Classes Tailwind équivalentes, à réutiliser dans les composants. */
  className: 'outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2',
} as const;

/** Cible tactile minimale recommandée (WCAG 2.2 — 24 px, Apple/Google — 44 px). */
export const minTouchTarget = 44;
