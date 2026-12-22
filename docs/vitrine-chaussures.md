# Spécification — Site vitrine « Soleya » (chaussures)

- **Statut** : approuvé (décisions orchestrateur figées) — source de vérité pour l'implémentation.
- **Auteur** : architecte.
- **Cible d'implémentation** : `apps/vitrine` (nouveau dossier du monorepo).
- **Portée de ce document** : spécification complète, aucun code. Le dev-web implémente depuis ce document.
- **Date** : 2026-12-22.

> Règle de lecture pour le dev-web : tout ce qui est écrit ici est contractuel. En cas de doute sur un point non couvert, **ne pas improviser** — poser une carte de clarification plutôt que de choisir librement une valeur de marque, de thème ou de texte légal.

---

## 1. Objectif, cible et routage

### 1.1 Objectif

Site vitrine one-page pour « Soleya », boutique de chaussures pour toute la famille à Abidjan (Cocody). Le site présente le catalogue (homme, femme, enfant) avec les pointures disponibles et leur état de stock, localise la boutique sur une carte, expose les témoignages de clients satisfaits et rend accessibles les informations légales. Aucune vente en ligne : la conversion se fait par un lien WhatsApp pré-rempli.

### 1.2 Cible

Familles et clients d'Abidjan et de Côte d'Ivoire, achetant en boutique ou via WhatsApp. Le ton est chaleureux, éditorial, de proximité ; le contenu est entièrement en français.

### 1.3 Arborescence des routes

| Route | Page | Rendu |
|---|---|---|
| `/` | Accueil one-page (toutes les sections, ancres) | `HomePage` |
| `/mentions-legales` | Mentions légales | `MentionsLegalesPage` |
| `/confidentialite` | Politique de confidentialité | `ConfidentialitePage` |
| `/cgv` | Conditions générales de vente | `CgvPage` |

- Routage : `react-router-dom` v6 (`BrowserRouter`, `Routes`, `Route`).
- Les ancres de l'accueil (`#collection`, `#boutique`, `#avis`, `#faq`) sont des `id` HTML sur les sections, navigables via des liens internes et depuis les pages légales (lien « Retour à l'accueil »).
- Rewrite SPA : `apps/vitrine/vercel.json` (voir §5.1).

---

## 2. Décisions figées (rappel)

Ces décisions sont verrouillées ; ce document ne fait que les détailler.

| Domaine | Décision |
|---|---|
| Stack | Vite 5 + React 18 + TypeScript strict + Tailwind 3.4 (mêmes versions que `apps/web`) |
| Backend | **Aucun** (pas de BDD, pas d'API, pas de PWA/service worker, pas de panier, pas de paiement, pas de formulaire serveur) |
| Marque | « Soleya » — Chaussures pour toute la famille. Baseline : « Le pas juste, pour toute la famille. » |
| Coordonnées | Angré 8e Tranche, Rue L112, Cocody — Abidjan · Tél/WhatsApp +225 07 00 00 00 00 · contact@soleya.ci · Lun–Sam 8h30–19h30, Dim 10h–14h · carte ≈ lat 5.3985, lon -3.9780 |
| Design system | `@dev-team/design-system` vendorisé dans `apps/vitrine/design-system`, thème `resolveTheme({ name: 'soleya', mode: 'light', accent: 'amber', overrides: {…} })` |
| Couleurs | Aucune couleur en dur dans les composants (rôles sémantiques uniquement). Hex permis **uniquement** dans `src/theme.ts` et `src/content/site.ts` (coloris produits) |
| Illustrations | SVG faits main, un composant par type de chaussure, colorés par le coloris du produit |
| Carte | Leaflet 1.9 + react-leaflet 4, tuiles OSM, attribution obligatoire, repli texte |
| Catalogue | 3 catégories — Homme (5, 39–46), Femme (6, 35–42), Enfant (4, 24–38) ; CTA « Commander sur WhatsApp » (`wa.me`) |

---

## 3. Wireframe textuel (accueil, dans l'ordre figé)

Chaque sous-section décrit le contenu exact, la hiérarchie des titres et les interactions. Le corps de page utilise les rôles sémantiques (`bg-background`, `text-text`, `text-muted`, `border`, etc.) — **jamais de hex**.

### 3.1 En-tête / navigation collante (`<Header>`)

- Barre collante en haut (`position: sticky; top: 0`), fond `surface`, bordure basse `border`.
- Gauche : logotype « **Soleya** » (texte en serif `text-text`, graisse `bold`) + baseline optionnelle en `text-muted` masquée sous `sm`.
- Droite (desktop) : liens d'ancres `Collection` → `#collection`, `La boutique` → `#boutique`, `Avis` → `#avis`, `FAQ` → `#faq`.
- Bouton principal « Commander » (lien `wa.me` générique sans modèle) : fond `bg-accent`, texte `text-accent-contrast`.
- Mobile : bouton burger (`IconButton`) ouvrant un menu déroulant plein largeur listant les mêmes ancres ; fermeture au clic sur un lien.
- Hiérarchie : le logotype est le seul titre de niveau « marque » de l'en-tête (pas de `<h1>` ici ; le `<h1>` est réservé au hero).

### 3.2 Hero (`<Hero>`)

- **`<h1>`** : « Le pas juste, pour toute la famille. » (serif, `text-5xl` desktop / `text-4xl` mobile, `text-text`).
- Sous-titre (`<p>` `text-lg` `text-muted`) : « Chaussures homme, femme et enfant, du 24 au 46. Essayez en boutique à Cocody ou commandez sur WhatsApp. »
- Deux CTA :
  1. Principal « Voir la collection » → ancre `#collection` (`bg-accent`, `text-accent-contrast`).
  2. Secondaire « Commander sur WhatsApp » → `wa.me` générique (`bg-surface`, bordure `border-strong`, `text-text`).
- Illustration SVG du produit phare (ex. `Baskets` coloris terre cuite) à droite ; sous `md`, l'illustration passe au-dessus du texte.
- Hiérarchie : `h1` puis `p` ; les CTA sont des `<a>` ou `<Button asChild>`.

### 3.3 Bandeau de réassurance (sous le hero)

- Fond `accent-soft`, quatre items sur une ligne (2×2 en mobile), chacun : icône SVG maison + libellé court en `text-text` :
  1. **Pointures 24 → 46** — toute la famille.
  2. **Essayage en boutique** — Angré, Cocody.
  3. **Échange sous 7 jours** — à condition, voir CGV.
  4. **Conseil personnalisé** — en boutique ou sur WhatsApp.

### 3.4 Collection (`#collection`, `<Collection>`)

- **`<h2>`** : « Notre collection » (serif).
- Filtres : quatre boutons/onglets **Tous / Homme / Femme / Enfant** (composant `Tabs` du design system ou groupe de `Button`). Le filtre actif est marqué (`bg-accent` + `text-accent-contrast` ; inactif `bg-surface` + `border`). État initial : « Tous ».
- Grille de cartes produit (voir `ProductCard`) : 1 colonne mobile, 2 en `sm`, 3 en `lg` (15 produits).
- Interaction : cliquer un filtre re-filtre la grille en local (état React, aucune navigation) ; le filtre conserve les cartes dans leur ordre catalogue.

**`ProductCard`** (une carte = un produit) :
- Illustration SVG colorée par le coloris du produit (en haut).
- Badge éventuel en surimpression (`Nouveauté` → `bg-accent` `text-accent-contrast` ; `Rupture` → `bg-danger-soft` `text-danger`).
- Nom du produit (`<h3>`, serif, `text-text`) + catégorie en `text-muted` (ex. « Homme »).
- Prix : entier FCFA formaté « 28 000 FCFA » (`text-text`, graisse semibold).
- Sélecteur de pointure : rangée de puces cliquables (une par `size`). État : disponible → cliquable (`bg-surface`, bordure `border-strong`) ; **rupture** (`inStock: false`) → désactivée, barrée, `text-muted`, fond `surface`, bordure `border`.
- CTA unique « Commander sur WhatsApp » : lien `wa.me` pré-rempli avec le modèle et **la pointure sélectionnée**. Tant qu'aucune pointure n'est choisie, le bouton est désactivé avec un libellé d'aide « Choisissez une pointure ».
- Produit en rupture totale (toutes pointures `inStock: false`) : badge `Rupture`, pas de sélecteur actif, CTA remplacé par le texte `text-muted` « Réassort prochainement ».

### 3.5 La boutique (`#boutique`, `<Boutique>`)

- **`<h2>`** : « La boutique ».
- Deux colonnes (`lg`), empilées en mobile :
  1. **Carte** (Leaflet) : centre `[5.3985, -3.9780]`, zoom 15, `TileLayer` OSM avec attribution obligatoire (`© OpenStreetMap contributors`), `Marker` + `Popup` « Soleya — Angré 8e Tranche, Rue L112, Cocody ».
  2. **Coordonnées** : adresse, téléphone (`tel:` vers `+2250700000000`), WhatsApp (`wa.me`), email (`mailto:`), **horaires** (Lun–Sam 8h30–19h30, Dim 10h–14h), et un bouton « Itinéraire » ouvrant `https://www.openstreetmap.org/directions?to=5.3985%2C-3.9780` (nouvel onglet).
- **Repli** : si les tuiles ne chargent pas (erreur `tileerror` ou timeout), afficher à la place de la carte un bloc texte (`border`, `surface`) contenant l'adresse complète + le lien « Itinéraire » OSM. L'attribution OSM reste affichée tant que la carte est visible.

### 3.6 Témoignages (`#avis`, `<Avis>`)

- **`<h2>`** : « Ils nous font confiance ».
- Grille de 6 cartes (1 col mobile, 2 en `sm`, 3 en `lg`), chaque carte :
  - Nom du client (semibold) + quartier/ville (`text-muted`).
  - Note 1–5 en étoiles (composant `Rating`, 5 étoiles dont N pleines ; étoiles pleines en `text-accent`).
  - Produit acheté (`text-muted`, ex. « Derby Abidjan »).
  - Texte du témoignage (`text-text`).
  - Date (`text-muted`, `text-sm`).

### 3.7 FAQ (`#faq`, `<Faq>`)

- **`<h2>`** : « Questions fréquentes ».
- 5 questions en accordéon (ou `<details>`/`<summary>` stylés). Titre de question en semibold ; réponse en `text-muted`. Un seul panneau ouvert à la fois (ou `details` natif). Contenu : voir §4.3.

### 3.8 Pied de page (`<Footer>`)

- Fond `background`, bordure haute `border`.
- Trois zones :
  1. Coordonnées (adresse, tél, email, horaires).
  2. Navigation légale : liens vers `/mentions-legales`, `/confidentialite`, `/cgv`.
  3. Mention finale : « © 2026 Soleya — Chaussures pour toute la famille. Site de démonstration, contenu fictif. »
- Chaque lien légal est un `<Link>` (route SPA), pas un `<a>` plein.

---

## 4. Jeu de contenu (100 % copiable)

Tout ce qui suit se recopie tel quel dans `src/content/site.ts`, précédé du commentaire obligatoire :

```ts
// ⚠️ CONTENU DE DÉMONSTRATION — à remplacer avant mise en production.
// Identifiants légaux fictifs, témoignages fictifs, coordonnées fictives.
```

### 4.1 Identité et coordonnées

```ts
export const identity = {
  brand: 'Soleya',
  tagline: 'Chaussures pour toute la famille',
  baseline: 'Le pas juste, pour toute la famille.',
  address: 'Angré 8e Tranche, Rue L112, Cocody — Abidjan',
  city: 'Abidjan',
  country: "Côte d'Ivoire",
  phoneDisplay: '+225 07 00 00 00 00',          // affiché
  phoneE164: '+2250700000000',                    // pour tel:
  whatsappNumber: '2250700000000',                // pour wa.me (sans + ni espaces)
  email: 'contact@soleya.ci',
  hours: [
    { days: 'Lundi – Samedi', time: '8h30 – 19h30' },
    { days: 'Dimanche', time: '10h00 – 14h00' },
  ],
  map: { lat: 5.3985, lon: -3.9780, zoom: 15 },
  // Identifiants légaux FICTIFS (à remplacer par les vrais avant mise en production)
  legal: {
    legalForm: 'SARL',
    capital: '5 000 000 FCFA',          // fictif
    rccm: 'CI-ABJ-2024-B-12345',        // fictif
    taxId: '2401234567',                // N° CC fictif
    publicationDirector: 'M. Yao N’Dri, gérant', // fictif
  },
};
```

### 4.2 Catégories

```ts
export const categories = [
  { id: 'homme', label: 'Homme' },
  { id: 'femme', label: 'Femme' },
  { id: 'enfant', label: 'Enfant' },
] as const;
```

### 4.3 Produits (15)

Type de donnée :

```ts
export interface ShoeSize { size: number; inStock: boolean }
export interface Product {
  id: string;
  name: string;
  category: 'homme' | 'femme' | 'enfant';
  illustration: IllustrationType;   // clé du registry §5.4
  colorName: string;                 // libellé du coloris (affiché)
  colorHex: string;                  // hex du coloris (donnée, permis ici)
  priceFCFA: number;                 // entier strictement positif
  badge?: 'Nouveauté' | 'Rupture';   // éventuel
  sizes: ShoeSize[];                 // au moins 1 pointure
}
```

Liste complète (à recopier) :

| # | id | nom | cat. | illustration | coloris | prix (FCFA) | badge | pointures |
|---|---|---|---|---|---|---|---|---|
| 1 | `derby-abidjan` | Derby Abidjan | homme | `derby` | Cognac `#7A4A2B` | 28 000 | — | 39–46, **43 rupture** |
| 2 | `sneaker-cocody` | Sneaker Cocody | homme | `sneaker` | Écru `#E8E4DA` | 24 500 | Nouveauté | 39–46, tout en stock |
| 3 | `mocassin-plateau` | Mocassin Plateau | homme | `mocassin` | Camel `#B07A3D` | 26 000 | — | 39–46, **44 et 45 rupture** |
| 4 | `bottine-yamoussoukro` | Bottine Yamoussoukro | homme | `bottine` | Brun nuit `#3E2A1E` | 32 500 | — | 39–46, tout en stock |
| 5 | `baskets-angre` | Baskets Angré | homme | `baskets` | Terre cuite `#B4451F` | 29 500 | — | 39–46, tout en stock |
| 6 | `sandale-lagune` | Sandale Lagune | femme | `sandale` | Sable `#D8C3A5` | 15 500 | — | 35–42, tout en stock |
| 7 | `escarpin-riviera` | Escarpin Riviera | femme | `escarpin` | Noir `#1C1917` | 27 000 | Nouveauté | 35–42, **38 rupture** |
| 8 | `ballerine-marcory` | Ballerine Marcory | femme | `ballerine` | Rose poudré `#D9A5A0` | 18 500 | — | 35–42, tout en stock |
| 9 | `sandale-talon-palmier` | Sandale à talon Palmier | femme | `sandale-talon` | Corail `#C96A43` | 24 000 | — | 35–42, tout en stock |
| 10 | `mule-banco` | Mule Banco | femme | `mule` | Ivoire `#F0E6D6` | 19 500 | — | 35–42, tout en stock |
| 11 | `bottine-chelsea-treichville` | Bottine Chelsea Treichville | femme | `bottine-chelsea` | Taupe `#8B7D6B` | 31 000 | — | 35–42, **36 rupture** |
| 12 | `basket-enfant-petit-foot` | Basket Petit Foot | enfant | `basket-enfant` | Bleu ciel `#7FA3C4` | 12 500 | Nouveauté | 24–33, tout en stock |
| 13 | `sandale-enfant-plage` | Sandale Plage | enfant | `sandale-enfant` | Jaune soleil `#E5B93C` | 9 500 | Rupture | 24–34, **tout en rupture** |
| 14 | `chaussure-ecole-ecolier` | Chaussure d'école Écolier | enfant | `chaussure-ecole` | Noir `#26221E` | 14 000 | — | 28–38, tout en stock |
| 15 | `botte-pluie-arc-en-ciel` | Botte de pluie Arc-en-ciel | enfant | `botte-pluie` | Vert prairie `#5B8C4E` | 13 000 | — | 24–36, tout en stock |

> Contraintes vérifiées : 5 produits homme (39–46), 6 femme (35–42), 4 enfant (24–38) ; au moins une pointure en rupture sur **4** produits (exigence minimale : 2) ; un produit en rupture totale (#13) pour montrer l'état « Rupture ».

Règle de génération des tableaux de pointures (le dev peut écrire une petite fonction ou recopier les tableaux) : pour chaque produit, `sizes = [{ size, inStock }, …]` sur la plage indiquée, avec `inStock: false` uniquement sur les pointures listées en rupture. Exemple produit #1 :

```ts
{
  id: 'derby-abidjan',
  name: 'Derby Abidjan',
  category: 'homme',
  illustration: 'derby',
  colorName: 'Cognac',
  colorHex: '#7A4A2B',
  priceFCFA: 28000,
  sizes: [39,40,41,42,43,44,45,46].map(size => ({ size, inStock: size !== 43 })),
},
```

### 4.4 Témoignages (6)

```ts
export interface Testimonial {
  name: string;
  location: string;      // quartier / ville
  rating: 1 | 2 | 3 | 4 | 5;
  product: string;       // nom du produit acheté
  text: string;
  date: string;          // format « jj mois aaaa »
}
```

| name | location | note | produit | date |
|---|---|---|---|---|
| Awa Koné | Cocody, Abidjan | 5 | Derby Abidjan | 14 décembre 2026 |
| Jean-Marc Kouassi | Yopougon, Abidjan | 5 | Baskets Angré | 3 décembre 2026 |
| Mariam Traoré | Marcory, Abidjan | 4 | Escarpin Riviera | 28 novembre 2026 |
| Serge Amani | Angré, Abidjan | 5 | Mocassin Plateau | 20 novembre 2026 |
| Fatou Bamba | Koumassi, Abidjan | 5 | Chaussure d'école Écolier | 9 novembre 2026 |
| Christophe N'Guessan | Bouaké | 4 | Botte de pluie Arc-en-ciel | 30 octobre 2026 |

Textes :

1. **Awa Koné** — « J'ai offert les derbies à mon mari pour son anniversaire. Cuir souple, finitions impeccables, il ne les quitte plus. L'essayage en boutique a été rapide et le conseil vraiment à l'écoute. »
2. **Jean-Marc Kouassi** — « Enfin des baskets confortables pour aller au travail et le week-end. La couleur terre cuite sort de l'ordinaire. Commande passée sur WhatsApp, reçue en deux jours. »
3. **Mariam Traoré** — « De très jolis escarpins, une hauteur parfaite pour tenir toute la journée. Petite attente sur la taille 38, mais l'équipe m'a prévenue et proposé l'échange sans frais. »
4. **Serge Amani** — « Deuxième paire achetée chez Soleya. Le rapport qualité-prix est imbattable. J'ai échangé une pointure sous sept jours, exactement comme promis. »
5. **Fatou Bamba** — « Mon fils porte la chaussure d'école depuis la rentrée, elle n'a pas bougé. Solide et élégante. Je recommande à toutes les mamans. »
6. **Christophe N'Guessan** — « Commandée pour ma fille depuis Bouaké via WhatsApp. Reçue en 48 h, tailles conformes. Parfaite pour la saison des pluies. »

### 4.5 FAQ (5 questions/réponses)

1. **Comment commander une paire ?** — Choisissez le modèle et la pointure sur la fiche, puis cliquez sur « Commander sur WhatsApp ». Un message pré-rempli s'ouvre ; notre équipe confirme la disponibilité et convient avec vous du retrait en boutique ou de la livraison.
2. **Puis-je essayer les chaussures avant d'acheter ?** — Oui. Tous les modèles disponibles sont essayables en boutique, à Angré 8e Tranche (Cocody), du lundi au samedi de 8h30 à 19h30 et le dimanche de 10h à 14h.
3. **Quels sont les délais et conditions d'échange ?** — Vous disposez de 7 jours après l'achat pour échanger une paire non portée, dans son emballage d'origine et sur présentation du justificatif. Voir les CGV pour le détail.
4. **Quelles pointures proposez-vous ?** — Du 24 au 46 selon le modèle : enfant 24–38, femme 35–42, homme 39–46. La disponibilité par pointure est indiquée sur chaque fiche produit.
5. **Livrez-vous hors d'Abidjan ?** — Oui, sur commande WhatsApp. Les frais et délais de livraison sont confirmés au moment de la commande, partout en Côte d'Ivoire.

### 4.6 Pages légales (textes complets)

Chaque page porte, en tête, la mention : **« Modèle fourni à titre indicatif — à faire valider par un juriste avant mise en production. »**

#### 4.6.1 Mentions légales (`/mentions-legales`)

> Modèle fourni à titre indicatif — à faire valider par un juriste avant mise en production.

**Éditeur du site.** Le site `soleya.ci` est édité par la société **Soleya SARL**, au capital de 5 000 000 FCFA *(montant fictif)*, immatriculée au Registre du Commerce et du Crédit Mobilier d'Abidjan sous le numéro **CI-ABJ-2024-B-12345** *(numéro fictif)*, N° de Compte Contribuable **2401234567** *(numéro fictif)*. Siège social : Angré 8e Tranche, Rue L112, Cocody — Abidjan, Côte d'Ivoire.

**Directeur de la publication.** M. Yao N'Dri, gérant *(identité fictive)*.

**Contact.** Téléphone / WhatsApp : +225 07 00 00 00 00 · Email : contact@soleya.ci.

**Hébergeur.** Vercel Inc., 340 S Lemon Ave #4133, Walnut, CA 91789, USA.

**Propriété intellectuelle.** La marque « Soleya », le contenu du site, les textes et les illustrations (SVG) sont la propriété exclusive de Soleya SARL. Toute reproduction, représentation ou exploitation, totale ou partielle, sans autorisation écrite préalable est interdite et constitue une contrefaçon au sens des textes en vigueur.

#### 4.6.2 Politique de confidentialité (`/confidentialite`)

> Modèle fourni à titre indicatif — à faire valider par un juriste avant mise en production.

**Collecte de données.** Ce site vitrine ne collecte **aucune donnée personnelle** : pas de formulaire, pas de compte, pas de panier, pas de paiement en ligne, pas d'inscription à une newsletter.

**Cookies.** Ce site n'utilise **aucun cookie de suivi** et ne dépose aucun traceur à des fins publicitaires ou de mesure d'audience.

**Polices et ressources.** Les polices de caractères sont auto-hébergées (aucun appel à Google Fonts ou autre CDN au moment de l'affichage). Les illustrations sont des SVG embarqués.

**Carte.** L'affichage de la carte de localisation charge des tuiles depuis les serveurs d'**OpenStreetMap** (tiers). Ce chargement peut transmettre votre adresse IP à OpenStreetMap, uniquement pour afficher la carte. Aucune donnée n'est conservée par Soleya à cette occasion.

**WhatsApp.** Le bouton « Commander sur WhatsApp » ouvre l'application WhatsApp ; les échanges qui en résultent relèvent de la politique de confidentialité de WhatsApp/Meta.

**Cadre légal.** Le traitement (inexistant) s'entend au sens de la **loi n° 2013-450 du 19 juin 2013** relative à la protection des données à caractère personnel (Côte d'Ivoire) et de l'autorité de régulation **ARTCI**.

**Vos droits.** Conformément aux textes en vigueur, vous disposez de droits d'accès, de rectification et d'opposition. Pour toute question, écrivez à contact@soleya.ci.

#### 4.6.3 Conditions générales de vente (`/cgv`)

> Modèle fourni à titre indicatif — à faire valider par un juriste avant mise en production.

**Article 1 — Objet.** Les présentes conditions encadrent les ventes de chaussures proposées par Soleya SARL, en boutique et sur commande via WhatsApp.

**Article 2 — Prix.** Les prix sont exprimés en francs CFA (FCFA), toutes taxes comprises (TTC), et sont des montants entiers. Ils sont ceux affichés sur le site au moment de la commande et peuvent être modifiés à tout moment, sans rétroactivité.

**Article 3 — Disponibilité.** Les pointures disponibles sont indiquées sur chaque fiche produit. Une pointure marquée « rupture » n'est pas commandable. La disponibilité est confirmée par l'équipe au moment de la commande WhatsApp.

**Article 4 — Commande.** La commande s'effectue via le bouton « Commander sur WhatsApp » : le client envoie un message pré-rempli mentionnant le modèle et la pointure. Le règlement s'effectue en boutique ou selon les modalités convenues par message ; **aucun paiement n'est réalisé en ligne**.

**Article 5 — Retrait et livraison.** Le retrait se fait en boutique (Angré 8e Tranche, Cocody). La livraison est possible sur accord préalable, les frais et délais étant confirmés au moment de la commande.

**Article 6 — Échange.** Le client dispose de **7 jours** après l'achat pour échanger une paire non portée, dans son emballage d'origine et sur présentation du justificatif d'achat. Les articles soldés ou portés ne sont ni repris ni échangés.

**Article 7 — Garantie.** Les produits bénéficient de la garantie légale de conformité et de la garantie des vices cachés prévues par le droit ivoirien.

**Article 8 — Responsabilité.** Soleya ne saurait être tenue responsable d'un usage inadapté des produits ni de l'indisponibilité temporaire du site.

**Article 9 — Droit applicable.** Les présentes conditions sont soumises au droit ivoirien. Tout litige relève des tribunaux d'Abidjan.

---

## 5. Architecture des fichiers de `apps/vitrine`

### 5.1 Racine de l'app

```
apps/vitrine/
├── index.html                     # entrée Vite (lang="fr", title, meta description, favicon.svg)
├── package.json                   # name "vitrine", scripts dev/build/typecheck/test + predev/prebuild
├── vite.config.ts                 # react(), resolve.dedupe react, optimizeDeps.exclude design-system
├── tsconfig.json                  # miroir de apps/web (strict: true, moduleResolution bundler)
├── tailwind.config.ts             # {...dsConfig, content: ['./index.html','./src/**/*.{ts,tsx}','./design-system/src/**/*.{ts,tsx}']}
├── postcss.config.js              # tailwindcss + autoprefixer
├── vercel.json                    # rewrite SPA
├── scripts/sync-design-system.mjs # lanceur local (recette apps/web, cible apps/vitrine/design-system)
├── design-system/                 # copie vendorisée (versionnée git) — NE JAMAIS éditer à la main
├── public/
│   └── favicon.svg                # monogramme « S » SVG maison
└── src/ …
```

`package.json` (versions strictement alignées sur `apps/web`) :

```json
{
  "name": "vitrine",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "preview": "vite preview",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "predev": "node scripts/sync-design-system.mjs",
    "prebuild": "node scripts/sync-design-system.mjs"
  },
  "dependencies": {
    "@dev-team/design-system": "file:./design-system",
    "leaflet": "^1.9.4",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-leaflet": "^4.2.1",
    "react-router-dom": "^6.28.0"
  },
  "devDependencies": {
    "@types/leaflet": "^1.9.12",
    "@types/react": "^18.3.12",
    "@types/react-dom": "^18.3.1",
    "@vitejs/plugin-react": "^4.3.4",
    "autoprefixer": "^10.4.20",
    "postcss": "^8.4.49",
    "tailwindcss": "^3.4.15",
    "typescript": "^5.6.3",
    "vite": "^5.4.11",
    "vitest": "^2.1.8"
  }
}
```

`vercel.json` (rewrite SPA — exclure `assets/` et les fichiers statiques de `public/`) :

```json
{
  "rewrites": [
    { "source": "/((?!assets/|favicon\\.svg).*)", "destination": "/index.html" }
  ]
}
```

**Synchronisation du design system (même recette que `apps/web`)** : `apps/vitrine/scripts/sync-design-system.mjs` copie `packages/design-system/{src, tailwind.config.ts}` vers `apps/vitrine/design-system/` (liste `ENTRIES` explicite, `cpSync`), et n'est invoqué que si le monorepo est présent (sinon, sur Vercel, la copie versionnée est utilisée telle quelle). Invoqué par `predev`/`prebuild`. La copie `design-system/` est **versionnée** dans git et ne doit jamais être éditée à la main.

### 5.2 `src/`

```
src/
├── main.tsx                       # import '../design-system/src/styles.css' + './index.css' + App
├── App.tsx                        # BrowserRouter + ThemeProvider + Routes
├── index.css                      # @tailwind base/components/utilities + base serif + html/body height
├── theme.ts                       # resolveTheme('soleya') — SEUL endroit des hex du thème
├── vite-env.d.ts
├── content/
│   └── site.ts                    # TOUT le contenu (identité, catégories, produits, avis, FAQ, textes légaux)
├── illustrations/
│   ├── index.ts                   # registry: Record<IllustrationType, FC<{color:string}>>
│   ├── Derby.tsx  Sneaker.tsx  Mocassin.tsx  Bottine.tsx  Baskets.tsx
│   ├── Sandale.tsx  Escarpin.tsx  Ballerine.tsx  SandaleTalon.tsx  Mule.tsx
│   ├── BottineChelsea.tsx
│   └── BasketEnfant.tsx  SandaleEnfant.tsx  ChaussureEcole.tsx  BottePluie.tsx
├── lib/
│   ├── whatsapp.ts                # buildWhatsAppLink(product, size) -> wa.me
│   └── color.ts                   # shade(hex, factor) : assombrit/éclaircit un coloris (pas de hex en dur)
├── components/
│   ├── layout/Header.tsx  Footer.tsx
│   ├── sections/Hero.tsx  Collection.tsx  ProductCard.tsx  Boutique.tsx  Avis.tsx  Faq.tsx
│   ├── legal/LegalPage.tsx        # gabarit commun des 3 pages légales (titre + texte + retour)
│   └── ui/ProductIllustration.tsx  Rating.tsx  SectionHeading.tsx
├── pages/
│   ├── HomePage.tsx               # assemble Header + Hero + Collection + Boutique + Avis + Faq + Footer
│   ├── MentionsLegalesPage.tsx  ConfidentialitePage.tsx  CgvPage.tsx
└── test/
    ├── theme.test.ts
    └── content.test.ts
```

### 5.3 Thème (`src/theme.ts`)

**Point de vigilance (piège connu)** : `ThemeProvider` accepte `string | ThemeConfig`, **pas** un `ResolvedTheme`. On exporte donc la **config**, et le thème résolu pour les tests.

```ts
import { resolveTheme, type ThemeConfig } from '@dev-team/design-system';

export const soleyaTheme: ThemeConfig = {
  name: 'soleya',
  mode: 'light',
  accent: 'amber',
  overrides: {
    background: '#F6F1E7',
    surface: '#FCF9F2',
    surfaceRaised: '#FFFFFF',
    text: '#1C1917',
    textMuted: '#5C5246',
    border: '#E4D9C5',
    borderStrong: '#6E6355',
    accent: '#B4451F',
    accentHover: '#963A1A',
    accentMuted: '#8A3415',
    accentSoft: '#F4DFD2',
    accentContrast: '#FFFFFF',
    success: '#2C7437',
    successSoft: '#DFF0E2',
    warning: '#8B5A0B',
    warningSoft: '#F7EBCB',
    danger: '#B3261E',
    dangerSoft: '#F6DAD7',
    info: '#2A5F8A',
    infoSoft: '#D9E7F2',
  },
};

// Résolu : utilisé par les tests et l'audit de contraste.
export const soleya = resolveTheme(soleyaTheme);
```

Dans `App.tsx` : `<ThemeProvider theme={soleyaTheme}>…</ThemeProvider>` (ne **pas** passer `soleya`, qui est résolu).

### 5.4 Illustrations SVG (`src/illustrations/`)

- Un composant React par type ; le type `IllustrationType` est l'union exacte : `'derby' | 'sneaker' | 'mocassin' | 'bottine' | 'sandale' | 'escarpin' | 'ballerine' | 'sandale-talon' | 'baskets' | 'bottine-chelsea' | 'mule' | 'basket-enfant' | 'sandale-enfant' | 'chaussure-ecole' | 'botte-pluie'`.
- Chaque composant : `function Derby({ color }: { color: string }) { return <svg …>…</svg>; }`, `viewBox` fixe (ex. `0 0 200 140`), `role="img"`, `aria-label={nom}`.
- **Règle de colorisation** : le SVG n'embarque **aucune couleur en dur**. Il reçoit `color` (le `colorHex` du produit) et construit deux tons dérivés via `shade()` : un ton principal (`color`) et un ton ombre (`shade(color, 0.82)`). Les aplats sont des `fill` propulsés par ces tons ; les traits/fonds internes utilisent `rgb(var(--ds-surface))` si nécessaire.
- Style : **aplats plats, sans dégradé, sans photo, sans CDN**, tracés géométriques simples, angle de vue latéral 3/4 cohérent entre tous les types, silhouette reconnaissable par famille (enfant = proportions plus petites/trapues).
- `src/illustrations/index.ts` exporte `illustrationRegistry: Record<IllustrationType, FC<{color:string}>>` ; `ProductIllustration` (ui) fait le lookup et rend le composant avec le `colorHex` du produit.

### 5.5 WhatsApp (`src/lib/whatsapp.ts`)

```ts
export function buildWhatsAppLink(product: Product, size?: number): string {
  const text = size
    ? `Bonjour Soleya 👋, je souhaite commander le modèle « ${product.name} » en pointure ${size} (${product.colorName}). Est-il disponible ?`
    : `Bonjour Soleya 👋, je souhaite des informations sur vos chaussures.`;
  return `https://wa.me/${identity.whatsappNumber}?text=${encodeURIComponent(text)}`;
}
```

Ouvert en `target="_blank" rel="noopener noreferrer"`.

---

## 6. Charte graphique

### 6.1 Tokens du thème Soleya

Valeurs ci-dessus (§5.3). **Contraste vérifié** (calcul WCAG 2.1, `auditTheme` → 0 échec) :

| Couple (texte / fond) | FG | BG | Ratio | Seuil | Statut |
|---|---|---|---|---|---|
| Texte / fond | `#1C1917` | `#F6F1E7` | 15.54 | 4.5 | ✅ |
| Texte / surface | `#1C1917` | `#FCF9F2` | 16.63 | 4.5 | ✅ |
| Texte atténué / surface | `#5C5246` | `#FCF9F2` | 7.26 | 4.5 | ✅ |
| Texte atténué / fond | `#5C5246` | `#F6F1E7` | 6.78 | 4.5 | ✅ |
| Texte sur accent | `#FFFFFF` | `#B4451F` | 5.51 | 4.5 | ✅ |
| Texte sur accent (hover) | `#FFFFFF` | `#963A1A` | 7.20 | 4.5 | ✅ |
| Accent atténué / surface | `#8A3415` | `#FCF9F2` | 7.73 | 4.5 | ✅ |
| Danger / surface | `#B3261E` | `#FCF9F2` | 6.22 | 4.5 | ✅ |
| Succès / surface | `#2C7437` | `#FCF9F2` | 5.46 | 4.5 | ✅ |
| Alerte / surface | `#8B5A0B` | `#FCF9F2` | 5.60 | 4.5 | ✅ |
| Info / surface | `#2A5F8A` | `#FCF9F2` | 6.44 | 4.5 | ✅ |
| Texte / accent doux | `#1C1917` | `#F4DFD2` | 13.60 | 4.5 | ✅ |
| Bordure de contrôle / surface | `#6E6355` | `#FCF9F2` | 5.58 | 3.0 | ✅ |
| Accent atténué / surface (UI) | `#8A3415` | `#FCF9F2` | 7.73 | 3.0 | ✅ |

- `border` (séparateur décoratif) `#E4D9C5` est mesuré mais exempt de seuil (WCAG 1.4.11).
- Les paires douces (ex. `success` sur `successSoft`) atteignent aussi ≥ 4.5 : `success`/`successSoft` = 4.84, `warning`/`warningSoft` = 4.96, `danger`/`dangerSoft` = 4.96, `info`/`infoSoft` = 5.37, `accentMuted`/`accentSoft` = 6.32.

### 6.2 Typographie

- **Titres (h1–h3)** : serif de caractère. Police libre auto-hébergée si téléchargeable au moment du build (**Fraunces**, SIL Open Font License, support des accents français), fichiers `woff2` versionnés dans `src/assets/fonts/` et déclarés via `@font-face` (aucun appel Google Fonts au runtime). **Pile de repli** : `Fraunces, Georgia, 'Times New Roman', serif`. Si la police ne peut pas être téléchargée, utiliser directement la pile système `Georgia, 'Times New Roman', serif`.
- **Corps** : sans-serif système (pile `fontFamily.sans` du design system : Inter, ui-sans-serif, system-ui, Segoe UI, Roboto…).
- Échelle : `h1` = `text-5xl` (48px) desktop / `text-4xl` (36px) mobile ; `h2` = `text-3xl` (30px) ; `h3` (nom produit) = `text-xl` (20px) ; corps = `text-base` (16px) ; méta/date = `text-sm` (14px). Interlignes : ceux du design system.
- Titres serif : `font-weight: 700`, `letter-spacing: -0.01em`. Déclarer une classe utilitaire `font-serif` dans `tailwind.config.ts` (extension `fontFamily.serif`), le design system n'en fournissant pas.

### 6.3 Espacement et conteneur

- Échelle : celle du design system (base 4 px). Sections : `py-16` (64px) mobile, `py-20` (80px) desktop ; espacement entre cartes : `gap-4`/`gap-6`.
- Conteneur : `max-w-6xl` (1152px) centré, `px-4` mobile / `px-6` desktop.
- Cibles tactiles : `min-h-touch` (44px) sur tout élément interactif (puces de pointure comprises).

### 6.4 Formes

- **Coins peu arrondis** : grandes surfaces et hero `rounded-none` ; cartes, boutons, badges, puces `rounded-sm` (6px). **Aucun** `rounded-full`, **aucun** `rounded-xl`/`rounded-lg`.
- Ombres : uniquement celles du design system (`shadows`), utilisées avec parcimonie (cartes au survol). Pas d'ombre lourde.
- Bordure : `border` (1px) pour les séparations fines, `border-strong` pour les contours de contrôles interactifs.

### 6.5 Règles des illustrations SVG

- Aplats plats (sans dégradé), deux tons dérivés du coloris produit, silhouettes cohérentes, `viewBox` identique par famille de proportion, aucune couleur en dur, aucun réseau/CDN. Voir §5.4.

---

## 7. Plan de tests

### 7.1 Tests unitaires (Vitest)

**`src/test/theme.test.ts`**
- `auditTheme(soleya.tokens)` : aucun échec sur les couples soumis à seuil (`summarizeContrast(…).failures.length === 0`), soit 13 contrôles requis conformes.
- `borderStrong` vs `surface` : `contrastRatio(…) >= 3`.
- `text` vs `surface` et `textMuted` vs `surface` : `>= 4.5`.
- `soleya.tokens` contient les 21 rôles sémantiques attendus.

**`src/test/content.test.ts`** (invariants)
- Les `id` produits sont **uniques**.
- Les 3 catégories sont couvertes et dans les bonnes quantités : homme = 5, femme = 6, enfant = 4.
- Chaque produit a **≥ 1 pointure** (`sizes.length >= 1`).
- Chaque prix est un **entier strictement positif** (`Number.isInteger(p) && p > 0`).
- **≥ 6 témoignages**, chacun avec note entre 1 et 5, nom non vide, texte non vide.
- Les **3 textes légaux** sont non vides (longueur > seuil minimal).
- Chaque `illustration` est une clé présente dans `illustrationRegistry`.
- Les pointures de chaque produit sont comprises dans la plage de sa catégorie (homme 39–46, femme 35–42, enfant 24–38).

### 7.2 Vérifications statiques et build

- `npm run typecheck` (`tsc --noEmit`) : **0 erreur**, en mode `strict`.
- `npm run build` : build Vite **vert** (aucune erreur TS ni bundle).
- `npm run test` : tous les tests verts.

### 7.3 Vérifications visuelles (manuelles)

- **Desktop 1440×900** et **mobile 375×812** : sections dans l'ordre, filtres fonctionnels, sélection de pointure puis CTA WhatsApp actif, carte OSM avec attribution, accordéon FAQ, ancres fluides.
- **Aucun débordement horizontal** sur les deux tailles : `document.documentElement.scrollWidth === document.documentElement.clientWidth`.
- **Contraste** : aucun texte illisible ; `auditTheme` vert (§7.1) en est la preuve automatisée.
- **Repli carte** : en coupant le réseau (ou en simulant un échec de tuile), le bloc texte (adresse + itinéraire) s'affiche sans casser la mise en page.

---

## 8. Critères d'acceptation

1. `apps/vitrine` compile (`typecheck` + `build` verts) avec les versions alignées sur `apps/web` (Vite 5, React 18, TS strict, Tailwind 3.4).
2. Le thème `soleya` est défini via `resolveTheme({ name: 'soleya', mode: 'light', accent: 'amber', overrides })` et **passe `auditTheme()` sans échec** ; aucune couleur en dur hors `src/theme.ts` et `src/content/site.ts`.
3. Les 4 routes fonctionnent (`/`, `/mentions-legales`, `/confidentialite`, `/cgv`) avec rewrite SPA Vercel ; chaque page légale porte la mention « modèle à faire valider par un juriste ».
4. L'accueil rend, dans l'ordre : en-tête collant → hero + réassurance → collection (filtres Tous/Homme/Femme/Enfant) → boutique (carte + coordonnées) → 6 témoignages → FAQ (5 questions) → pied de page.
5. Les 15 produits sont présents (5/6/4), avec pointures + état de stock, et au moins une pointure en rupture sur ≥ 2 produits ; le CTA « Commander sur WhatsApp » construit un lien `wa.me` pré-rempli modèle + pointure.
6. La carte Leaflet OSM affiche un marqueur sur la boutique, porte l'attribution obligatoire et offre un repli texte (adresse + itinéraire OSM).
7. Les illustrations sont des SVG faits main, colorisés par le coloris du produit, sans image externe ni CDN.
8. Contenu 100 % centralisé dans `src/content/site.ts`, éditable sans toucher aux composants.
9. Tests Vitest verts (§7.1), aucun débordement horizontal sur 1440×900 et 375×812.
10. Aucune modification de `apps/web`, `apps/api`, `apps/mobile`, `packages/` ; le design system est consommé via la copie vendorisée `apps/vitrine/design-system` (jamais éditée à la main).

## 9. Limites connues

- **Aucun backend** : pas de stock temps réel, pas de commande persistée, pas de paiement en ligne.
- **Contenu fictif** : marque, coordonnées, identifiants légaux, témoignages et FAQ sont des démonstrations à remplacer avant mise en production.
- **Pas de formulaire** (contact, newsletter) ni de compte client.
- **Unilingue** (français uniquement), pas d'i18n.
- **Carte dépendante du réseau** : sans connexion, repli texte (l'itinéraire OSM nécessite aussi le réseau).
- **Pas de PWA/service worker** (contrairement à `apps/web`) : pas de mode hors-ligne.
- **Pas de panier** : une commande = un produit + une pointure par clic WhatsApp.
- Les **textes légaux** sont des modèles indicatifs, non validés par un juriste.
