import { describe, expect, it } from 'vitest';
import { products } from '../content/site';
import { WALK_FADE, WALK_STOPS } from './walkContent';
import {
  WALK_GEOMETRY,
  WALK_TRACK_VH,
  activeStopId,
  cameraZ,
  clamp01,
  followProgress,
  layoutShelves,
  orderForWalk,
  scrollTopForAnchor,
  stopVisibility,
  walkProgress,
} from './walkModel';

describe('walk-in : géométrie et répartition des panneaux', () => {
  it('ordonne le catalogue homme, femme, enfant sans perdre de produit', () => {
    const ordered = orderForWalk(products);
    expect(ordered).toHaveLength(products.length);
    const categoryOf = ordered.map((product) => product.category);
    expect([...new Set(categoryOf)]).toEqual(['homme', 'femme', 'enfant']);
    // Les catégories sont contiguës (jamais entrecoupées).
    const firstFemme = categoryOf.indexOf('femme');
    const firstEnfant = categoryOf.indexOf('enfant');
    expect(categoryOf.slice(0, firstFemme).every((c) => c === 'homme')).toBe(true);
    expect(categoryOf.slice(firstFemme, firstEnfant).every((c) => c === 'femme')).toBe(true);
    expect(categoryOf.slice(firstEnfant).every((c) => c === 'enfant')).toBe(true);
  });

  it('alterne les murs et espace les panneaux sans chevauchement', () => {
    const spots = layoutShelves(products);
    expect(spots).toHaveLength(products.length);
    expect(spots[0].side).toBe('right');
    expect(spots[0].z).toBe(WALK_GEOMETRY.firstBoardZ);
    for (let i = 1; i < spots.length; i += 1) {
      expect(spots[i].side).not.toBe(spots[i - 1].side);
      expect(spots[i - 1].z - spots[i].z).toBe(WALK_GEOMETRY.boardGap);
      // Deux panneaux d'un même mur sont séparés d'au moins deux pas.
      if (i >= 2) expect(spots[i - 2].z - spots[i].z).toBe(2 * WALK_GEOMETRY.boardGap);
    }
    // Tous les panneaux restent entre la façade et le mur du comptoir.
    for (const spot of spots) {
      expect(spot.z).toBeLessThan(WALK_GEOMETRY.facadeZ);
      expect(spot.z).toBeGreaterThan(WALK_GEOMETRY.backZ);
    }
  });

  it('la caméra part devant la façade et finit au comptoir', () => {
    expect(cameraZ(0)).toBe(WALK_GEOMETRY.startZ);
    expect(cameraZ(1)).toBe(WALK_GEOMETRY.endZ);
    expect(cameraZ(0.5)).toBeCloseTo((WALK_GEOMETRY.startZ + WALK_GEOMETRY.endZ) / 2, 6);
    // Bornage hors [0, 1].
    expect(cameraZ(-2)).toBe(WALK_GEOMETRY.startZ);
    expect(cameraZ(4)).toBe(WALK_GEOMETRY.endZ);
    // La caméra passe sous la façade puis s'arrête avant le mur du fond.
    expect(WALK_GEOMETRY.endZ).toBeGreaterThan(WALK_GEOMETRY.backZ);
  });
});

describe('walk-in : progression et lissage', () => {
  it('borne la progression entre 0 et 1', () => {
    expect(clamp01(-1)).toBe(0);
    expect(clamp01(2)).toBe(1);
    expect(clamp01(Number.NaN)).toBe(0);
    expect(walkProgress(0, 1000)).toBe(0);
    expect(walkProgress(500, 1000)).toBe(0.5);
    expect(walkProgress(5000, 1000)).toBe(1);
    expect(walkProgress(100, 0)).toBe(0);
    expect(walkProgress(100, -10)).toBe(0);
  });

  it('le suivi exponentiel converge vers la cible sans la dépasser', () => {
    let current = 0;
    for (let i = 0; i < 400; i += 1) current = followProgress(current, 1, 1 / 60);
    expect(current).toBeCloseTo(1, 4);
    expect(current).toBeLessThanOrEqual(1);
    // Un pas de temps nul ne change rien ; la valeur reste stable sur place.
    expect(followProgress(0.4, 0.9, 0)).toBe(0.4);
    expect(followProgress(0.4, 0.4, 0.016)).toBe(0.4);
    // Indépendant du framerate : 2 × 8,3 ms ≈ 1 × 16,6 ms.
    const a = followProgress(followProgress(0, 1, 1 / 120), 1, 1 / 120);
    const b = followProgress(0, 1, 1 / 60);
    expect(a).toBeCloseTo(b, 6);
  });

  it('l’ancre d’un point de repère donne la bonne position de scroll', () => {
    expect(scrollTopForAnchor(0, 7200)).toBe(0);
    expect(scrollTopForAnchor(0.5, 7200)).toBe(3600);
    expect(scrollTopForAnchor(1, 7200)).toBe(7200);
    expect(scrollTopForAnchor(2, 7200)).toBe(7200);
    expect(scrollTopForAnchor(-1, 7200)).toBe(0);
    expect(WALK_TRACK_VH).toBeGreaterThan(1);
  });
});

describe('walk-in : arrêts de la visite', () => {
  it('les arrêts sont ordonnés, sans chevauchement et couvrent la marche', () => {
    expect(WALK_STOPS[0].id).toBe('entree');
    expect(WALK_STOPS[WALK_STOPS.length - 1].id).toBe('comptoir');
    let previousAnchor = -1;
    for (let i = 0; i < WALK_STOPS.length; i += 1) {
      const stop = WALK_STOPS[i];
      expect(stop.to).toBeGreaterThan(stop.from);
      expect(stop.anchor).toBeGreaterThan(previousAnchor);
      expect(stop.anchor).toBeGreaterThanOrEqual(0);
      expect(stop.anchor).toBeLessThanOrEqual(1);
      previousAnchor = stop.anchor;
      if (i > 0) expect(stop.from).toBeGreaterThanOrEqual(WALK_STOPS[i - 1].to);
      // Le fondu (entrant + sortant) tient dans la fenêtre.
      expect((stop.fade ?? WALK_FADE) * 2).toBeLessThanOrEqual(stop.to - stop.from);
    }
    expect(WALK_STOPS[0].from).toBeLessThanOrEqual(0);
    expect(WALK_STOPS[WALK_STOPS.length - 1].to).toBeGreaterThanOrEqual(1);
  });

  it('l’opacité d’un arrêt suit un fondu entrant puis sortant', () => {
    const stop = { from: 0.2, to: 0.5, fade: 0.05 };
    expect(stopVisibility(0.1, stop)).toBe(0);
    expect(stopVisibility(0.2, stop)).toBe(0);
    expect(stopVisibility(0.225, stop)).toBeCloseTo(0.5, 6);
    expect(stopVisibility(0.35, stop)).toBe(1);
    expect(stopVisibility(0.475, stop)).toBeCloseTo(0.5, 6);
    expect(stopVisibility(0.5, stop)).toBe(0);
    expect(stopVisibility(0.9, stop)).toBe(0);
    // Sans fondu, la fenêtre est binaire.
    expect(stopVisibility(0.25, { from: 0.2, to: 0.5, fade: 0 })).toBe(1);
    expect(stopVisibility(0.55, { from: 0.2, to: 0.5, fade: 0 })).toBe(0);
  });

  it('l’arrêt actif est le dernier arrêt dont la fenêtre a commencé', () => {
    expect(activeStopId(WALK_STOPS, 0)).toBe('entree');
    expect(activeStopId(WALK_STOPS, 0.15)).toBe('entree');
    expect(activeStopId(WALK_STOPS, 0.18)).toBe('homme');
    expect(activeStopId(WALK_STOPS, 0.46)).toBe('femme');
    expect(activeStopId(WALK_STOPS, 0.8)).toBe('enfant');
    expect(activeStopId(WALK_STOPS, 0.95)).toBe('comptoir');
    expect(activeStopId(WALK_STOPS, 1)).toBe('comptoir');
  });

  it('au milieu de chaque allée, la caméra est bien entre les panneaux de cet univers', () => {
    const spots = layoutShelves(products);
    for (const id of ['homme', 'femme', 'enfant'] as const) {
      const stop = WALK_STOPS.find((s) => s.id === id)!;
      const mid = (stop.from + stop.to) / 2;
      const cam = cameraZ(mid);
      const zs = spots.filter((spot) => spot.product.category === id).map((spot) => spot.z);
      expect(zs.length).toBeGreaterThan(0);
      expect(cam).toBeLessThanOrEqual(Math.max(...zs));
      expect(cam).toBeGreaterThanOrEqual(Math.min(...zs));
    }
  });

  it('la caméra est encore devant la façade pendant l’arrêt d’entrée, et au comptoir à la fin', () => {
    const entree = WALK_STOPS.find((s) => s.id === 'entree')!;
    expect(cameraZ(entree.from)).toBeGreaterThan(WALK_GEOMETRY.facadeZ);
    // L'entrée se termine après le passage sous le linteau.
    expect(cameraZ(entree.to)).toBeLessThan(WALK_GEOMETRY.facadeZ);
    // Au comptoir, la caméra s'arrête juste devant le mur du fond.
    expect(WALK_GEOMETRY.endZ - WALK_GEOMETRY.backZ).toBeGreaterThan(0);
    expect(WALK_GEOMETRY.endZ - WALK_GEOMETRY.backZ).toBeLessThan(500);
  });

  it('les enseignes d’allée sont placées au début de leur univers', () => {
    const spots = layoutShelves(products);
    for (const id of ['homme', 'femme', 'enfant'] as const) {
      const signZ = WALK_GEOMETRY.signs[id];
      const firstOfCategory = Math.max(...spots.filter((s) => s.product.category === id).map((s) => s.z));
      // L'enseigne est un peu avant le premier panneau (côté visiteur, z plus grand).
      const gapToSign = signZ - firstOfCategory;
      expect(gapToSign).toBeGreaterThan(0);
      expect(gapToSign).toBeLessThanOrEqual(WALK_GEOMETRY.boardGap);
    }
  });
});
