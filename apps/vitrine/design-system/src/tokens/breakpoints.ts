/**
 * Points de rupture — miroir exact des préfixes Tailwind (sm, md, lg, xl, 2xl).
 * Utilisables en JS (`window.matchMedia`) comme en CSS.
 */
export const breakpoints = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
} as const;

/** `media.md` → '(min-width: 768px)'. */
export const media = Object.fromEntries(
  Object.entries(breakpoints).map(([key, value]) => [key, `(min-width: ${value}px)`]),
) as Record<keyof typeof breakpoints, string>;

export type BreakpointName = keyof typeof breakpoints;
