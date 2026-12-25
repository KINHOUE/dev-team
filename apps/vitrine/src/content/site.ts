// ⚠️ CONTENU DE DÉMONSTRATION — à remplacer avant mise en production.
// Identifiants légaux fictifs, témoignages fictifs, coordonnées fictives.

/* ------------------------------------------------------------------ */
/* Identité et coordonnées                                             */
/* ------------------------------------------------------------------ */

export const identity = {
  brand: 'Soleya',
  tagline: 'Chaussures pour toute la famille',
  baseline: 'Le pas juste, pour toute la famille.',
  address: 'Angré 8e Tranche, Rue L112, Cocody — Abidjan',
  city: 'Abidjan',
  country: "Côte d'Ivoire",
  phoneDisplay: '+225 07 00 00 00 00', // affiché
  phoneE164: '+225****0000', // pour tel:
  whatsappNumber: '2250700000000', // pour wa.me (sans + ni espaces)
  email: 'contact@soleya.ci',
  hours: [
    { days: 'Lundi – Samedi', time: '8h30 – 19h30' },
    { days: 'Dimanche', time: '10h00 – 14h00' },
  ],
  map: { lat: 5.3985, lon: -3.978, zoom: 15 },
  // Identifiants légaux FICTIFS (à remplacer par les vrais avant mise en production)
  legal: {
    legalForm: 'SARL',
    capital: '5 000 000 FCFA', // fictif
    rccm: 'CI-ABJ-2024-B-12345', // fictif
    taxId: '2401234567', // N° CC fictif
    publicationDirector: 'M. Yao N’Dri, gérant', // fictif
  },
};

/* ------------------------------------------------------------------ */
/* Réassurance (bandeau sous le hero)                                  */
/* ------------------------------------------------------------------ */

export interface ReassuranceItem {
  icon: 'sizes' | 'shop' | 'exchange' | 'advice';
  title: string;
  text: string;
}

export const reassurance: ReassuranceItem[] = [
  { icon: 'sizes', title: 'Pointures 24 → 46', text: 'toute la famille.' },
  { icon: 'shop', title: 'Essayage en boutique', text: 'Angré, Cocody.' },
  { icon: 'exchange', title: 'Échange sous 7 jours', text: 'à condition, voir CGV.' },
  { icon: 'advice', title: 'Conseil personnalisé', text: 'en boutique ou sur WhatsApp.' },
];

export const reassuranceNote = 'Échange sous 7 jours à condition — voir les conditions générales de vente.';

/* ------------------------------------------------------------------ */
/* Catégories                                                           */
/* ------------------------------------------------------------------ */

export const categories = [
  { id: 'homme', label: 'Homme' },
  { id: 'femme', label: 'Femme' },
  { id: 'enfant', label: 'Enfant' },
] as const;

export type CategoryId = (typeof categories)[number]['id'];

/** Plages de pointures par catégorie (utilisées par les tests d'invariants). */
export const categorySizeRange: Record<CategoryId, { min: number; max: number }> = {
  homme: { min: 39, max: 46 },
  femme: { min: 35, max: 42 },
  enfant: { min: 24, max: 38 },
};

/* ------------------------------------------------------------------ */
/* Produits (15)                                                        */
/* ------------------------------------------------------------------ */

export interface ShoeSize {
  size: number;
  inStock: boolean;
}

export interface Product {
  id: string;
  name: string;
  category: CategoryId;
  /** Photographie réelle du modèle, servie localement depuis `public/images/products/`. */
  image: string;
  colorName: string;
  colorHex: string;
  priceFCFA: number;
  badge?: 'Nouveauté' | 'Rupture';
  sizes: ShoeSize[];
}

/** Génère les pointures d'une plage, avec les tailles en rupture listées. */
function sizesRange(from: number, to: number, outOfStock: number[] = []): ShoeSize[] {
  const sizes: ShoeSize[] = [];
  for (let size = from; size <= to; size += 1) {
    sizes.push({ size, inStock: !outOfStock.includes(size) });
  }
  return sizes;
}

export const products: Product[] = [
  {
    id: 'derby-abidjan',
    image: '/images/products/derby-abidjan.jpg',
    name: 'Derby Abidjan',
    category: 'homme',
    colorName: 'Cognac',
    colorHex: '#7A4A2B',
    priceFCFA: 28000,
    sizes: sizesRange(39, 46, [43]),
  },
  {
    id: 'sneaker-cocody',
    image: '/images/products/sneaker-cocody.jpg',
    name: 'Sneaker Cocody',
    category: 'homme',
    colorName: 'Écru',
    colorHex: '#E8E4DA',
    priceFCFA: 24500,
    badge: 'Nouveauté',
    sizes: sizesRange(39, 46),
  },
  {
    id: 'mocassin-plateau',
    image: '/images/products/mocassin-plateau.jpg',
    name: 'Mocassin Plateau',
    category: 'homme',
    colorName: 'Camel',
    colorHex: '#B07A3D',
    priceFCFA: 26000,
    sizes: sizesRange(39, 46, [44, 45]),
  },
  {
    id: 'bottine-yamoussoukro',
    image: '/images/products/bottine-yamoussoukro.jpg',
    name: 'Bottine Yamoussoukro',
    category: 'homme',
    colorName: 'Brun nuit',
    colorHex: '#3E2A1E',
    priceFCFA: 32500,
    sizes: sizesRange(39, 46),
  },
  {
    id: 'baskets-angre',
    image: '/images/products/baskets-angre.jpg',
    name: 'Baskets Angré',
    category: 'homme',
    colorName: 'Terre cuite',
    colorHex: '#B4451F',
    priceFCFA: 29500,
    sizes: sizesRange(39, 46),
  },
  {
    id: 'sandale-lagune',
    image: '/images/products/sandale-lagune.jpg',
    name: 'Sandale Lagune',
    category: 'femme',
    colorName: 'Sable',
    colorHex: '#D8C3A5',
    priceFCFA: 15500,
    sizes: sizesRange(35, 42),
  },
  {
    id: 'escarpin-riviera',
    image: '/images/products/escarpin-riviera.jpg',
    name: 'Escarpin Riviera',
    category: 'femme',
    colorName: 'Noir',
    colorHex: '#1C1917',
    priceFCFA: 27000,
    badge: 'Nouveauté',
    sizes: sizesRange(35, 42, [38]),
  },
  {
    id: 'ballerine-marcory',
    image: '/images/products/ballerine-marcory.jpg',
    name: 'Ballerine Marcory',
    category: 'femme',
    colorName: 'Rose poudré',
    colorHex: '#D9A5A0',
    priceFCFA: 18500,
    sizes: sizesRange(35, 42),
  },
  {
    id: 'sandale-talon-palmier',
    image: '/images/products/sandale-talon-palmier.jpg',
    name: 'Sandale à talon Palmier',
    category: 'femme',
    colorName: 'Corail',
    colorHex: '#C96A43',
    priceFCFA: 24000,
    sizes: sizesRange(35, 42),
  },
  {
    id: 'mule-banco',
    image: '/images/products/mule-banco.jpg',
    name: 'Mule Banco',
    category: 'femme',
    colorName: 'Ivoire',
    colorHex: '#F0E6D6',
    priceFCFA: 19500,
    sizes: sizesRange(35, 42),
  },
  {
    id: 'bottine-chelsea-treichville',
    image: '/images/products/bottine-chelsea-treichville.jpg',
    name: 'Bottine Chelsea Treichville',
    category: 'femme',
    colorName: 'Taupe',
    colorHex: '#8B7D6B',
    priceFCFA: 31000,
    sizes: sizesRange(35, 42, [36]),
  },
  {
    id: 'basket-enfant-petit-foot',
    image: '/images/products/basket-enfant-petit-foot.jpg',
    name: 'Basket Petit Foot',
    category: 'enfant',
    colorName: 'Bleu ciel',
    colorHex: '#7FA3C4',
    priceFCFA: 12500,
    badge: 'Nouveauté',
    sizes: sizesRange(24, 33),
  },
  {
    id: 'sandale-enfant-plage',
    image: '/images/products/sandale-enfant-plage.jpg',
    name: 'Sandale Plage',
    category: 'enfant',
    colorName: 'Jaune soleil',
    colorHex: '#E5B93C',
    priceFCFA: 9500,
    badge: 'Rupture',
    sizes: sizesRange(24, 34, [24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34]),
  },
  {
    id: 'chaussure-ecole-ecolier',
    image: '/images/products/chaussure-ecole-ecolier.jpg',
    name: "Chaussure d'école Écolier",
    category: 'enfant',
    colorName: 'Noir',
    colorHex: '#26221E',
    priceFCFA: 14000,
    sizes: sizesRange(28, 38),
  },
  {
    id: 'botte-pluie-arc-en-ciel',
    image: '/images/products/botte-pluie-arc-en-ciel.jpg',
    name: 'Botte de pluie Arc-en-ciel',
    category: 'enfant',
    colorName: 'Vert prairie',
    colorHex: '#5B8C4E',
    priceFCFA: 13000,
    sizes: sizesRange(24, 36),
  },
];

/* ------------------------------------------------------------------ */
/* Témoignages (6)                                                      */
/* ------------------------------------------------------------------ */

export interface Testimonial {
  name: string;
  location: string;
  rating: 1 | 2 | 3 | 4 | 5;
  product: string;
  text: string;
  date: string;
}

export const testimonials: Testimonial[] = [
  {
    name: 'Awa Koné',
    location: 'Cocody, Abidjan',
    rating: 5,
    product: 'Derby Abidjan',
    date: '14 décembre 2026',
    text: "J'ai offert les derbies à mon mari pour son anniversaire. Cuir souple, finitions impeccables, il ne les quitte plus. L'essayage en boutique a été rapide et le conseil vraiment à l'écoute.",
  },
  {
    name: 'Jean-Marc Kouassi',
    location: 'Yopougon, Abidjan',
    rating: 5,
    product: 'Baskets Angré',
    date: '3 décembre 2026',
    text: "Enfin des baskets confortables pour aller au travail et le week-end. La couleur terre cuite sort de l'ordinaire. Commande passée sur WhatsApp, reçue en deux jours.",
  },
  {
    name: 'Mariam Traoré',
    location: 'Marcory, Abidjan',
    rating: 4,
    product: 'Escarpin Riviera',
    date: '28 novembre 2026',
    text: "De très jolis escarpins, une hauteur parfaite pour tenir toute la journée. Petite attente sur la taille 38, mais l'équipe m'a prévenue et proposé l'échange sans frais.",
  },
  {
    name: 'Serge Amani',
    location: 'Angré, Abidjan',
    rating: 5,
    product: 'Mocassin Plateau',
    date: '20 novembre 2026',
    text: "Deuxième paire achetée chez Soleya. Le rapport qualité-prix est imbattable. J'ai échangé une pointure sous sept jours, exactement comme promis.",
  },
  {
    name: 'Fatou Bamba',
    location: 'Koumassi, Abidjan',
    rating: 5,
    product: "Chaussure d'école Écolier",
    date: '9 novembre 2026',
    text: "Mon fils porte la chaussure d'école depuis la rentrée, elle n'a pas bougé. Solide et élégante. Je recommande à toutes les mamans.",
  },
  {
    name: "Christophe N'Guessan",
    location: 'Bouaké',
    rating: 4,
    product: 'Botte de pluie Arc-en-ciel',
    date: '30 octobre 2026',
    text: 'Commandée pour ma fille depuis Bouaké via WhatsApp. Reçue en 48 h, tailles conformes. Parfaite pour la saison des pluies.',
  },
];

/* ------------------------------------------------------------------ */
/* FAQ (5)                                                              */
/* ------------------------------------------------------------------ */

export interface FaqItem {
  question: string;
  answer: string;
}

export const faq: FaqItem[] = [
  {
    question: 'Comment commander une paire ?',
    answer:
      "Choisissez le modèle et la pointure sur la fiche, puis cliquez sur « Commander sur WhatsApp ». Un message pré-rempli s'ouvre ; notre équipe confirme la disponibilité et convient avec vous du retrait en boutique ou de la livraison.",
  },
  {
    question: "Puis-je essayer les chaussures avant d'acheter ?",
    answer:
      "Oui. Tous les modèles disponibles sont essayables en boutique, à Angré 8e Tranche (Cocody), du lundi au samedi de 8h30 à 19h30 et le dimanche de 10h à 14h.",
  },
  {
    question: "Quels sont les délais et conditions d'échange ?",
    answer:
      "Vous disposez de 7 jours après l'achat pour échanger une paire non portée, dans son emballage d'origine et sur présentation du justificatif. Voir les CGV pour le détail.",
  },
  {
    question: 'Quelles pointures proposez-vous ?',
    answer:
      'Du 24 au 46 selon le modèle : enfant 24–38, femme 35–42, homme 39–46. La disponibilité par pointure est indiquée sur chaque fiche produit.',
  },
  {
    question: "Livrez-vous hors d'Abidjan ?",
    answer:
      "Oui, sur commande WhatsApp. Les frais et délais de livraison sont confirmés au moment de la commande, partout en Côte d'Ivoire.",
  },
];

/* ------------------------------------------------------------------ */
/* Pages légales (textes complets)                                      */
/* ------------------------------------------------------------------ */

export interface LegalSection {
  id: string;
  title: string;
  paragraphs: string[];
}

export interface LegalPageContent {
  path: string;
  title: string;
  description: string;
  updated: string;
  notice: string;
  sections: LegalSection[];
}

export const legalNotice =
  'Modèle fourni à titre indicatif — à faire valider par un juriste avant mise en production.';

/** Les paragraphes acceptent **gras** (balisage léger rendu par LegalPage). */
export const legalPages: Record<'mentionsLegales' | 'confidentialite' | 'cgv', LegalPageContent> = {
  mentionsLegales: {
    path: '/mentions-legales',
    title: 'Mentions légales',
    description: 'Mentions légales du site vitrine Soleya — éditeur, directeur de la publication, hébergeur.',
    updated: '22 décembre 2026',
    notice: legalNotice,
    sections: [
      {
        id: 'editeur',
        title: 'Éditeur du site',
        paragraphs: [
          "Le site soleya.ci est édité par la société **Soleya SARL**, au capital de 5 000 000 FCFA (montant fictif), immatriculée au Registre du Commerce et du Crédit Mobilier d'Abidjan sous le numéro **CI-ABJ-2024-B-12345** (numéro fictif), N° de Compte Contribuable **2401234567** (numéro fictif). Siège social : Angré 8e Tranche, Rue L112, Cocody — Abidjan, Côte d'Ivoire.",
        ],
      },
      {
        id: 'directeur-publication',
        title: 'Directeur de la publication',
        paragraphs: ["M. Yao N'Dri, gérant (identité fictive)."],
      },
      {
        id: 'contact',
        title: 'Contact',
        paragraphs: [
          'Téléphone / WhatsApp : +225 07 00 00 00 00 · Email : contact@soleya.ci.',
        ],
      },
      {
        id: 'hebergeur',
        title: 'Hébergeur',
        paragraphs: ['Vercel Inc., 340 S Lemon Ave #4133, Walnut, CA 91789, USA.'],
      },
      {
        id: 'propriete-intellectuelle',
        title: 'Propriété intellectuelle',
        paragraphs: [
          "La marque « Soleya », le contenu du site et les textes sont la propriété exclusive de Soleya SARL. Les photographies des produits servent d'illustration et proviennent de banques d'images libres de droits (Pexels) ; elles sont à remplacer par les photos réelles des modèles avant mise en production. Toute reproduction, représentation ou exploitation, totale ou partielle, sans autorisation écrite préalable est interdite et constitue une contrefaçon au sens des textes en vigueur.",
        ],
      },
    ],
  },
  confidentialite: {
    path: '/confidentialite',
    title: 'Politique de confidentialité',
    description: 'Politique de confidentialité du site vitrine Soleya — aucune collecte de données, aucun cookie de suivi.',
    updated: '22 décembre 2026',
    notice: legalNotice,
    sections: [
      {
        id: 'collecte',
        title: 'Collecte de données',
        paragraphs: [
          'Ce site vitrine ne collecte **aucune donnée personnelle** : pas de formulaire, pas de compte, pas de panier, pas de paiement en ligne, pas d’inscription à une newsletter.',
        ],
      },
      {
        id: 'cookies',
        title: 'Cookies',
        paragraphs: [
          'Ce site n’utilise **aucun cookie de suivi** et ne dépose aucun traceur à des fins publicitaires ou de mesure d’audience.',
        ],
      },
      {
        id: 'polices-ressources',
        title: 'Polices et ressources',
        paragraphs: [
          'Les polices de caractères et les photographies des produits sont auto-hébergées (aucun appel à Google Fonts ou à un CDN d’images au moment de l’affichage). Les photographies sont issues de la banque d’images libres de droits Pexels.',
        ],
      },
      {
        id: 'carte',
        title: 'Carte',
        paragraphs: [
          "L'affichage de la carte de localisation charge des tuiles depuis les serveurs d'**OpenStreetMap** (tiers). Ce chargement peut transmettre votre adresse IP à OpenStreetMap, uniquement pour afficher la carte. Aucune donnée n'est conservée par Soleya à cette occasion.",
        ],
      },
      {
        id: 'whatsapp',
        title: 'WhatsApp',
        paragraphs: [
          "Le bouton « Commander sur WhatsApp » ouvre l'application WhatsApp ; les échanges qui en résultent relèvent de la politique de confidentialité de WhatsApp/Meta.",
        ],
      },
      {
        id: 'cadre-legal',
        title: 'Cadre légal',
        paragraphs: [
          'Le traitement (inexistant) s’entend au sens de la **loi n° 2013-450 du 19 juin 2013** relative à la protection des données à caractère personnel (Côte d’Ivoire) et de l’autorité de régulation **ARTCI**.',
        ],
      },
      {
        id: 'vos-droits',
        title: 'Vos droits',
        paragraphs: [
          "Conformément aux textes en vigueur, vous disposez de droits d'accès, de rectification et d'opposition. Pour toute question, écrivez à contact@soleya.ci.",
        ],
      },
    ],
  },
  cgv: {
    path: '/cgv',
    title: 'Conditions générales de vente',
    description: 'Conditions générales de vente du site vitrine Soleya — commande, prix, retrait, livraison, échange.',
    updated: '22 décembre 2026',
    notice: legalNotice,
    sections: [
      {
        id: 'article-1',
        title: 'Article 1 — Objet',
        paragraphs: [
          'Les présentes conditions encadrent les ventes de chaussures proposées par Soleya SARL, en boutique et sur commande via WhatsApp.',
        ],
      },
      {
        id: 'article-2',
        title: 'Article 2 — Prix',
        paragraphs: [
          'Les prix sont exprimés en francs CFA (FCFA), toutes taxes comprises (TTC), et sont des montants entiers. Ils sont ceux affichés sur le site au moment de la commande et peuvent être modifiés à tout moment, sans rétroactivité.',
        ],
      },
      {
        id: 'article-3',
        title: 'Article 3 — Disponibilité',
        paragraphs: [
          "Les pointures disponibles sont indiquées sur chaque fiche produit. Une pointure marquée « rupture » n'est pas commandable. La disponibilité est confirmée par l'équipe au moment de la commande WhatsApp.",
        ],
      },
      {
        id: 'article-4',
        title: 'Article 4 — Commande',
        paragraphs: [
          "La commande s'effectue via le bouton « Commander sur WhatsApp » : le client envoie un message pré-rempli mentionnant le modèle et la pointure. Le règlement s'effectue en boutique ou selon les modalités convenues par message ; **aucun paiement n'est réalisé en ligne**.",
        ],
      },
      {
        id: 'article-5',
        title: 'Article 5 — Retrait et livraison',
        paragraphs: [
          "Le retrait se fait en boutique (Angré 8e Tranche, Cocody). La livraison est possible sur accord préalable, les frais et délais étant confirmés au moment de la commande.",
        ],
      },
      {
        id: 'article-6',
        title: 'Article 6 — Échange',
        paragraphs: [
          "Le client dispose de **7 jours** après l'achat pour échanger une paire non portée, dans son emballage d'origine et sur présentation du justificatif d'achat. Les articles soldés ou portés ne sont ni repris ni échangés.",
        ],
      },
      {
        id: 'article-7',
        title: 'Article 7 — Garantie',
        paragraphs: [
          'Les produits bénéficient de la garantie légale de conformité et de la garantie des vices cachés prévues par le droit ivoirien.',
        ],
      },
      {
        id: 'article-8',
        title: 'Article 8 — Responsabilité',
        paragraphs: [
          "Soleya ne saurait être tenue responsable d'un usage inadapté des produits ni de l'indisponibilité temporaire du site.",
        ],
      },
      {
        id: 'article-9',
        title: 'Article 9 — Droit applicable',
        paragraphs: [
          "Les présentes conditions sont soumises au droit ivoirien. Tout litige relève des tribunaux d'Abidjan.",
        ],
      },
    ],
  },
};

export const footerMention =
  '© 2026 Soleya — Chaussures pour toute la famille. Site de démonstration, contenu fictif.';

export const osrmDirectionsUrl = `https://www.openstreetmap.org/directions?to=${identity.map.lat.toFixed(4)}%2C${identity.map.lon.toFixed(4)}`;
