# Soleya — site vitrine (`apps/vitrine`)

Site vitrine one-page pour **Soleya**, boutique de chaussures pour toute la famille à Abidjan (Angré, Cocody).
Vite 5 + React 18 + TypeScript strict + Tailwind 3.4 + `@dev-team/design-system` (copie vendorisée) + Leaflet / OpenStreetMap.

> ⚠️ **Contenu de démonstration** : marque, coordonnées, identifiants légaux, témoignages, FAQ et textes légaux sont fictifs.
> Tout le contenu éditable est centralisé dans [`src/content/site.ts`](src/content/site.ts). Les textes légaux sont des modèles à faire valider par un juriste.

## Fonctionnalités

- Accueil one-page : header collant vitreux avec **barre de progression de lecture** et onglet actif selon la section (scrollspy), hero (pastilles de lieu, 3 cartes chiffres clés, produit phare en scène), bandeau de réassurance, collection filtrable en pills **numérotées** (Tous 15 / Homme 5 / Femme 6 / Enfant 4), boutique avec carte OSM, témoignages (carte note moyenne), FAQ en cartes, footer.
- 15 produits avec **photographies réelles** (banque d'images libres de droits Pexels, auto-hébergées dans `public/images/products/`, cadrées 3:2 en 1200×800), **ratio de disponibilité** (« 7/8 en stock »), pointures avec ruptures grisées, CTA « Commander sur WhatsApp » pré-rempli (modèle + pointure).
- **Barre d'actions mobile fixée en bas** (Appeler + Commander sur WhatsApp) : apparaît après le hero, s'efface dès que le pied de page est visible, respecte `safe-area-inset-bottom`.
- **Révélation au défilement** des cartes produit et des avis (fondu + glissement, IntersectionObserver, désactivée si `prefers-reduced-motion` ; sans JS le contenu reste visible).
- Pastille **Ouvert / Fermé** dans l'en-tête, calculée sur l'heure d'Abidjan (GMT, `src/lib/hours.ts`) et rafraîchie chaque minute.
- Carte Leaflet (tuiles OpenStreetMap assombries pour le thème, attribution obligatoire, marqueur maison) avec **repli texte** (adresse + itinéraire OSM) si les tuiles ne chargent pas.
- Pages légales : `/mentions-legales`, `/confidentialite`, `/cgv` (rewrite SPA Vercel).
- Thème Soleya **sombre « cockpit »** (bleu-nuit `#0B0D17`, cartes en dégradé vertical, terre cuite lumineuse) inspiré du Cockpit Hermes, via `resolveTheme` du design system ; aucune couleur en dur dans les composants.
- Police de titres **Fraunces** auto-hébergée (`src/assets/fonts/`, licence OFL) — aucun appel Google Fonts/CDN au runtime.
- Aucun backend, aucune base de données, pas de panier/paiement, pas de PWA.

## Démarrer

```bash
cd apps/vitrine
npm install
npm run dev          # http://localhost:5174
```

## Scripts

| Script | Rôle |
|---|---|
| `npm run dev` | Serveur de développement Vite (port 5174) |
| `npm run build` | `tsc --noEmit && vite build` (prebuild : synchro design system) |
| `npm run preview` | Sert le build sur http://localhost:4173 |
| `npm run typecheck` | `tsc --noEmit` (strict) |
| `npm test` | Tests Vitest (thème + contrastes, contenu, WhatsApp, coloris, horaires/statut d'ouverture, filtres et stock du catalogue) |

`predev` / `prebuild` lancent `scripts/sync-design-system.mjs` : en local il recopie `packages/design-system/{src,tailwind.config.ts,package.json,tsconfig.json}` vers `apps/vitrine/design-system` ; sur Vercel (dépôt tronqué à `apps/vitrine`) il sort en 0 et la copie vendorisée est utilisée telle quelle.
**Ne jamais éditer `apps/vitrine/design-system` à la main.**

## Modifier le contenu

Tout est dans `src/content/site.ts` : identité et coordonnées, réassurance, catégories, produits (prix, coloris, pointures, badge), témoignages, FAQ, pages légales, mention de pied de page.
Le thème est dans `src/theme.ts` (seul fichier avec `src/content/site.ts` autorisé à contenir des codes hex).

## Photographies produits

Les 15 photos sont des images réelles issues de **Pexels** (licence Pexels : usage gratuit, y compris commercial, sans attribution obligatoire), téléchargées puis recadrées en 3:2 (1200×800, JPEG progressif) dans `public/images/products/<id-produit>.jpg`. Elles illustrent le modèle et le coloris ; ce sont des photos de banque d'images, à remplacer par les photos réelles des modèles de la boutique.

| Produit | Photo Pexels |
|---|---|
| Derby Abidjan | [26587826](https://www.pexels.com/photo/26587826/) |
| Sneaker Cocody | [12628400](https://www.pexels.com/photo/12628400/) |
| Mocassin Plateau | [20763458](https://www.pexels.com/photo/20763458/) |
| Bottine Yamoussoukro | [32644167](https://www.pexels.com/photo/32644167/) |
| Baskets Angré | [1261005](https://www.pexels.com/photo/1261005/) |
| Sandale Lagune | [6046184](https://www.pexels.com/photo/6046184/) |
| Escarpin Riviera | [27204296](https://www.pexels.com/photo/27204296/) |
| Ballerine Marcory | [5168562](https://www.pexels.com/photo/5168562/) |
| Sandale à talon Palmier | [26856059](https://www.pexels.com/photo/26856059/) |
| Mule Banco | [27046150](https://www.pexels.com/photo/27046150/) |
| Bottine Chelsea Treichville | [40140188](https://www.pexels.com/photo/40140188/) |
| Basket Petit Foot | [5710076](https://www.pexels.com/photo/5710076/) |
| Sandale Plage | [24182392](https://www.pexels.com/photo/24182392/) |
| Chaussure d'école Écolier | [10485371](https://www.pexels.com/photo/10485371/) |
| Botte de pluie Arc-en-ciel | [14802536](https://www.pexels.com/photo/14802536/) |

## Déploiement Vercel

- Framework : Vite — Root Directory : `apps/vitrine`.
- Build : `npm run build` — Output Directory : `dist`.
- `vercel.json` fournit le rewrite SPA : toutes les routes (hors `assets/`, `images/` et `favicon.svg`) servent `/index.html`.
- Les photographies produits sont servies en statique depuis `public/images/products/` (copiées dans `dist/images/products/`) ; la CSP autorise `img-src 'self'`.
- Aucune variable d'environnement, aucune fonction serverless.

## Structure

```
src/
├── App.tsx, main.tsx, theme.ts, index.css
├── assets/fonts/            # Fraunces (woff2, licence OFL)
├── components/
│   ├── layout/              # Header, MobileCta, Footer
│   ├── sections/            # Hero, Reassurance, Collection, ProductCard, Boutique, Avis, Faq
│   ├── legal/               # LegalPage (gabarit des 3 pages)
│   └── ui/                  # Icon, Logo, ProductImage, Rating, Reveal, SectionHeading
├── content/site.ts          # 100 % du contenu éditable
├── lib/                     # whatsapp, hours (statut Ouvert/Fermé), catalog (filtres/stock), format, color, scroll
├── pages/                   # HomePage + 3 pages légales
└── test/                    # Vitest : theme, content, whatsapp, hours, catalog (30 tests)
```

## Limites connues

- Pas de backend ni de stock temps réel ; la conversion passe par WhatsApp.
- Carte dépendante du réseau (tuiles OSM) — repli texte prévu.
- Unilingue français, pas de PWA/hors-ligne, pas de paiement en ligne.
- Captures de référence : `screenshots/` (desktop 1440×900 + mobile 375×812).
