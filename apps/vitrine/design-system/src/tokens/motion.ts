/**
 * Mouvement — durées et courbes d'accélération.
 * Règle : aucune animation ne doit bloquer une action ; au-delà de 260 ms,
 * l'utilisateur perçoit une latence (voir aussi prefers-reduced-motion).
 */
export const duration = {
  instant: '0ms',
  fast: '120ms',
  base: '180ms',
  slow: '260ms',
  slower: '400ms',
} as const;

export const easing = {
  /** Déplacement standard (entrée et sortie symétriques). */
  standard: 'cubic-bezier(0.4, 0, 0.2, 1)',
  /** Entrée d'un élément (démarre vite, se pose). */
  decelerate: 'cubic-bezier(0, 0, 0.2, 1)',
  /** Sortie d'un élément (part vite). */
  accelerate: 'cubic-bezier(0.4, 0, 1, 1)',
  /** Rebond léger — à réserver aux confirmations. */
  spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
} as const;

/** Raccourcis `transition` prêts à l'emploi. */
export const transition = {
  fast: `${duration.fast} ${easing.standard}`,
  base: `${duration.base} ${easing.standard}`,
  slow: `${duration.slow} ${easing.standard}`,
} as const;

export type DurationName = keyof typeof duration;
export type EasingName = keyof typeof easing;
