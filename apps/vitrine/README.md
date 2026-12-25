# Soleya — site vitrine (`apps/vitrine`)

Site vitrine one-page pour **Soleya**, boutique de chaussures pour toute la famille à Abidjan (Angré, Cocody).
Vite 5 + React 18 + TypeScript strict + Tailwind 3.4 + `@dev-team/design-system` (copie vendorisée) + Leaflet / OpenStreetMap.

> ⚠️ **Contenu de démonstration** : marque, coordonnées, identifiants légaux, témoignages, FAQ et textes légaux sont fictifs.
> Tout le contenu éditable est centralisé dans [`src/content/site.ts`](src/content/site.ts). Les textes légaux sont des modèles à faire valider par un juriste.

## Fonctionnalités

- Accueil one-page : header collant vitreux avec **barre de progression de lecture** et onglet actif selon la section (scrollspy), hero (pastilles de lieu, 3 cartes chiffres clés, produit phare en scène), bandeau de réassurance, collection filtrable en pills **numérotées** (Tous 15 / Homme 5 / Femme 6 / Enfant 4), boutique avec carte OSM, témoignages (carte note moyenne), FAQ en cartes, footer.
- 15 produits illustrés en SVG maison (coloris du produit), **ratio de disponibilité** (« 7/8 en stock »), pointures avec ruptures grisées, CTA « Commander sur WhatsApp » pré-rempli (modèle + pointure).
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

## Déploiement Vercel

- Framework : Vite — Root Directory : `apps/vitrine`.
- Build : `npm run build` — Output Directory : `dist`.
- `vercel.json` fournit le rewrite SPA : toutes les routes (hors `assets/` et `favicon.svg`) servent `/index.html`.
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
│   └── ui/                  # Icon, Logo, ProductIllustration, Rating, Reveal, SectionHeading
├── content/site.ts          # 100 % du contenu éditable
├── illustrations/           # 15 SVG maison + registre
├── lib/                     # whatsapp, hours (statut Ouvert/Fermé), catalog (filtres/stock), format, color, scroll
├── pages/                   # HomePage + 3 pages légales
└── test/                    # Vitest : theme, content, whatsapp, hours, catalog (30 tests)
```

## Limites connues

- Pas de backend ni de stock temps réel ; la conversion passe par WhatsApp.
- Carte dépendante du réseau (tuiles OSM) — repli texte prévu.
- Unilingue français, pas de PWA/hors-ligne, pas de paiement en ligne.
- Captures de référence : `screenshots/` (desktop 1440×900 + mobile 375×812).
