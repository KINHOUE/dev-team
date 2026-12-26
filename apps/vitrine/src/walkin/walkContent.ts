import { categorySizeRange, identity, type CategoryId } from '../content/site';
import type { StopWindow } from './walkModel';

/** Identifiants des arrêts de la visite. */
export type WalkStopId = 'entree' | 'homme' | 'femme' | 'enfant' | 'comptoir';

export interface WalkStop extends StopWindow {
  id: WalkStopId;
  /** Libellé court pour le rail de progression. */
  label: string;
  /** Sur-titre (lieu / univers). */
  kicker: string;
  title: string;
  text: string;
  /** Position sur la piste (0..1) pour le point de repère. */
  anchor: number;
  /** Texte de l'enseigne suspendue au-dessus de l'allée (si applicable). */
  sign?: string;
}

const range = (category: CategoryId) => `${categorySizeRange[category].min} à ${categorySizeRange[category].max}`;

/** Durée de fondu (en fraction de p) des arrêts. */
export const WALK_FADE = 0.03;

/**
 * Les 5 arrêts de la visite. Les fenêtres sont calées sur la géométrie du
 * couloir (voir walkModel.test.ts) : chaque allée s'affiche pendant que la
 * caméra traverse ses panneaux.
 *
 * Repères de la caméra (startZ 320 → endZ -5450, soit 5770 px de marche) :
 * façade -460 → p ≈ 0,135 · enseigne homme -780 → 0,191 · dernier panneau
 * homme -2100 → 0,419 · enseigne femme -2280 → 0,451 · dernier panneau
 * femme -3900 → 0,731 · enseigne enfant -4080 → 0,763 · dernier panneau
 * enfant -5100 → 0,939.
 */
export const WALK_STOPS: readonly WalkStop[] = [
  {
    id: 'entree',
    label: 'Entrée',
    kicker: `${identity.brand} · ${identity.address}`,
    title: 'Entrez dans la boutique',
    text: "Faites défiler : la porte s'ouvre et l'allée se déroule. Chaque paire exposée s'ouvre d'un clic.",
    // Déjà pleinement visible à p = 0 (fondu entrant terminé avant le haut de page).
    from: -WALK_FADE,
    to: 0.15,
    anchor: 0,
  },
  {
    id: 'homme',
    label: 'Homme',
    kicker: `Côté homme · pointures ${range('homme')}`,
    title: "L'allée homme",
    text: 'Derby, sneakers, mocassins, bottines. Cliquez une paire pour voir ses pointures et commander.',
    from: 0.175,
    to: 0.42,
    anchor: 0.3,
    sign: 'Côté homme',
  },
  {
    id: 'femme',
    label: 'Femme',
    kicker: `Côté femme · pointures ${range('femme')}`,
    title: "L'allée femme",
    text: 'Sandales, escarpins, ballerines, mules, bottines. Cliquez une paire pour l’essayer.',
    from: 0.455,
    to: 0.735,
    anchor: 0.59,
    sign: 'Côté femme',
  },
  {
    id: 'enfant',
    label: 'Enfant',
    kicker: `Coin enfant · pointures ${range('enfant')}`,
    title: 'Le coin enfant',
    text: "De la rentrée à la saison des pluies : des paires pensées pour les journées d'enfants.",
    from: 0.765,
    to: 0.935,
    anchor: 0.855,
    sign: 'Coin enfant',
  },
  {
    id: 'comptoir',
    label: 'Comptoir',
    kicker: 'Le comptoir',
    title: 'Le bon pas vous attend.',
    text: 'Essayage en boutique ou commande sur WhatsApp : choisissez votre paire, on confirme la pointure.',
    from: 0.945,
    to: 1.25,
    anchor: 1,
  },
];

/** Le cue « Défilez pour entrer » disparaît sur les 7 premiers pour cent de la marche. */
export const WALK_CUE_END = 0.07;

export const WALK_HINT_LINES = ['Défilez pour avancer', 'Cliquez une paire pour l’ouvrir'] as const;
