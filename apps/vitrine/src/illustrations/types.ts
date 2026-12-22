export type IllustrationType =
  | 'derby'
  | 'sneaker'
  | 'mocassin'
  | 'bottine'
  | 'baskets'
  | 'sandale'
  | 'escarpin'
  | 'ballerine'
  | 'sandale-talon'
  | 'mule'
  | 'bottine-chelsea'
  | 'basket-enfant'
  | 'sandale-enfant'
  | 'chaussure-ecole'
  | 'botte-pluie';

export interface IllustrationProps {
  /** Coloris du produit (hex reçu du contenu — jamais en dur dans le SVG). */
  color: string;
  /** Texte alternatif / <title> du SVG. */
  title?: string;
}
