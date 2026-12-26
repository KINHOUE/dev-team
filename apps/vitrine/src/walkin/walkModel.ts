import type { CategoryId, Product } from '../content/site';

/**
 * Modèle de la visite « walk-in » Soleya.
 *
 * Un couloir en 3D CSS (world : x à droite, y vers le bas, z vers le visiteur).
 * La caméra est à l'origine du regard et avance vers -z quand la progression
 * `p` augmente ; le monde entier est translaté de `translateZ(cameraZ(p))`.
 * Tout est dérivé d'une seule valeur : `p` (0 = sur le trottoir devant la
 * boutique, 1 = au comptoir).
 *
 * Ce fichier est volontairement pur (aucun accès au DOM) pour être testable.
 */

export const WALK_GEOMETRY = {
  /** z de la caméra au départ (devant la façade) et à l'arrivée (devant le comptoir). */
  startZ: 320,
  endZ: -5450,
  /** Façade vitrée de la boutique (on passe dessous à p ≈ 0,135). */
  facadeZ: -460,
  /** Mur du fond (le comptoir). */
  backZ: -5750,
  /** Plans murs / plafond : de la façade au mur du fond. */
  wallCenterZ: -3105,
  wallLength: 5290,
  /** Sol : part du trottoir (z = +200) jusqu'au mur du fond. */
  floorCenterZ: -2775,
  floorLength: 5950,
  /** Plafond (y négatif) et sol (y positif) par rapport à l'œil. */
  ceilY: -250,
  floorY: 190,
  /** Demi-largeur du couloir (surchargée en CSS sur mobile via --wi-hw). */
  halfWidth: 320,
  /** Écart en z entre deux panneaux (en alternance gauche/droite → 600 px par mur). */
  boardGap: 300,
  firstBoardZ: -900,
  boardCenterY: -30,
  /** Enseignes d'allée suspendues. */
  signs: {
    homme: -780,
    femme: -2280,
    enfant: -4080,
  },
} as const;

export type WallSide = 'left' | 'right';

export interface ShelfSpot {
  product: Product;
  side: WallSide;
  /** Position z (négative) du panneau sur le mur. */
  z: number;
  /** Rang dans l'ordre de la visite (0..n-1), sert de numéro éditorial. */
  index: number;
}

const CATEGORY_ORDER: readonly CategoryId[] = ['homme', 'femme', 'enfant'];

/** Ordonne le catalogue par univers (homme, femme, enfant) en gardant l'ordre interne. */
export function orderForWalk(products: Product[]): Product[] {
  return CATEGORY_ORDER.flatMap((category) => products.filter((product) => product.category === category));
}

/**
 * Répartit les paires le long des deux murs : alternance droite/gauche,
 * z strictement décroissant. Deux panneaux d'un même mur sont espacés de
 * 2 × boardGap, ce qui évite tout chevauchement.
 */
export function layoutShelves(products: Product[]): ShelfSpot[] {
  return orderForWalk(products).map((product, index) => ({
    product,
    side: index % 2 === 0 ? 'right' : 'left',
    z: WALK_GEOMETRY.firstBoardZ - index * WALK_GEOMETRY.boardGap,
    index,
  }));
}

/** Borne une valeur dans [0, 1]. */
export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

/** Progression de la marche : 0 en haut de piste (devant la boutique), 1 au comptoir. */
export function walkProgress(scrollY: number, scrollSpan: number): number {
  if (!(scrollSpan > 0)) return 0;
  return clamp01(scrollY / scrollSpan);
}

/** Position z de la caméra pour une progression p (translation appliquée au monde). */
export function cameraZ(p: number): number {
  const t = clamp01(p);
  return WALK_GEOMETRY.startZ + (WALK_GEOMETRY.endZ - WALK_GEOMETRY.startZ) * t;
}

/**
 * Suivi exponentiel du scroll, indépendant du framerate : la caméra rejoint la
 * cible avec une queue de glisse douce (constante de temps `tau` secondes).
 */
export function followProgress(current: number, target: number, dt: number, tau = 0.28): number {
  if (dt <= 0) return current;
  const k = 1 - Math.exp(-dt / tau);
  const next = current + (target - current) * k;
  return Math.abs(target - next) < 0.00005 ? target : next;
}

/** Fenêtre de visibilité d'un arrêt sur la piste (progressions 0..1). */
export interface StopWindow {
  from: number;
  to: number;
  /** Durée du fondu entrant/sortant, en fraction de p (défaut 0,03). */
  fade?: number;
}

/** Opacité (0..1) d'un arrêt pour la progression p — mêmes maths que le CSS. */
export function stopVisibility(p: number, stop: StopWindow): number {
  const fade = stop.fade ?? 0.03;
  if (!(fade > 0)) return p >= stop.from && p <= stop.to ? 1 : 0;
  const fadeIn = clamp01((p - stop.from) / fade);
  const fadeOut = clamp01((stop.to - p) / fade);
  return fadeIn * fadeOut;
}

/** Arrêt actif pour une progression p : le dernier dont la fenêtre a commencé. */
export function activeStopId<T extends { id: string; from: number }>(stops: readonly T[], p: number): T['id'] {
  let active = stops[0];
  if (!active) return '' as T['id'];
  for (const stop of stops) {
    if (stop.from <= p) active = stop;
  }
  return active.id;
}

/** Hauteur de la piste de scroll, en multiples de 100vh (le stage sticky = 100vh). */
export const WALK_TRACK_VH = 9;

/**
 * Décalage au clic sur un point de repère : position de scroll (px) pour
 * atteindre l'ancre (0..1) le long de la piste.
 */
export function scrollTopForAnchor(anchor: number, scrollSpan: number): number {
  return Math.round(clamp01(anchor) * Math.max(0, scrollSpan));
}
