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
- Aucun panier/paiement, pas de PWA. Un **espace gérant** (`/admin`, protégé par mot de passe) et une API serverless (catalogue, ventes, clients) sont décrits ci-dessous.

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
| `npm run dev:api` | API locale sur http://127.0.0.1:8787 (proxifiée sous `/api` par Vite) |
| `npm run build` | `tsc --noEmit && vite build` (prebuild : synchro design system) |
| `npm run preview` | Sert le build sur http://localhost:4173 |
| `npm run typecheck` | `tsc --noEmit` (strict) |
| `npm test` | Tests Vitest (thème + contrastes, contenu, WhatsApp, coloris, horaires, catalogue, admin : stats, validation, session) |
| `npm run db:push` | Applique `prisma/schema.prisma` au schéma Postgres `soleya` |
| `npm run db:seed` | Crée les 15 articles + le jeu de ventes/clients de démonstration (idempotent) |

`predev` / `prebuild` lancent `scripts/sync-design-system.mjs` : en local il recopie `packages/design-system/{src,tailwind.config.ts,package.json,tsconfig.json}` vers `apps/vitrine/design-system` ; sur Vercel (dépôt tronqué à `apps/vitrine`) il sort en 0 et la copie vendorisée est utilisée telle quelle.
**Ne jamais éditer `apps/vitrine/design-system` à la main.**

## Espace gérant (`/admin`)

Page protégée par **mot de passe unique** (`ADMIN_PASSWORD`) ; session en cookie `httpOnly` signé HMAC (12 h). Elle s'appuie sur une API serverless (fonction Vercel `api/index.ts` → `server/handler.ts`) et Postgres (Neon, schéma dédié `soleya`).

- **Tableau de bord** : nombre de ventes (+ articles vendus), chiffre d'affaires (+ variation 30 j), nombre de clients (+ nouveaux sur 30 j), **articles disponibles** (modèles avec au moins une pointure en stock) et pointures en stock ; histogramme du CA sur 14 jours, ventes par catégorie, meilleures ventes, dernières ventes, alertes rupture.
- **Articles** : liste dense du catalogue avec photo, catégorie, coloris, prix, ratio de stock ; **+ Ajouter un article**, **Modifier**, **Supprimer** (confirmation). Le formulaire gère le nom, la catégorie, le prix FCFA, le coloris + la couleur, le badge (Nouveauté / Rupture), la **photo** (téléversement recadré 3:2 en 900×600 côté navigateur, ou choix d'une photo du catalogue) et les **pointures** (clic = rupture / remise en stock).
- Les articles créés/modifiés depuis l'admin **alimentent le catalogue public** : l'accueil lit `/api/products` (repli sur le catalogue statique de `src/content/site.ts` si l'API est indisponible).

> ⚠️ **Ventes et clients = données de démonstration** (`prisma/seed.ts`, 83 ventes / 24 clients sur 30 jours) : aucune vente n'est encore enregistrée depuis le site, les commandes passent par WhatsApp. Le bandeau du tableau de bord le rappelle. Les articles et leur stock, eux, sont réels.

### API (`/api/*`)

| Méthode | Route | Accès | Rôle |
|---|---|---|---|
| GET | `/api/health` | public | Test de vie |
| GET | `/api/products` | public | Catalogue (articles non archivés) |
| GET | `/api/image/:id` | public | Photo téléversée d'un article |
| GET | `/api/admin/session` | public | `{ authenticated }` |
| POST | `/api/admin/login` | public | Connexion (5 échecs / 10 min / IP) |
| POST | `/api/admin/logout` | session | Déconnexion (204) |
| GET | `/api/admin/stats` | session | Indicateurs du tableau de bord |
| GET | `/api/admin/products` | session | Liste des articles |
| POST | `/api/admin/products` | session | Créer un article (201) |
| PUT | `/api/admin/products/:id` | session | Modifier un article |
| DELETE | `/api/admin/products/:id` | session | Supprimer un article (204) |

Validation `zod` côté serveur (erreurs `{ error: { message, details: { champ: [msg] } } }`), en-tête `Origin` vérifié sur les requêtes mutantes (CSRF), cookies `httpOnly`/`SameSite=Lax`/`Secure`, aucune clé en dur.

### Variables d'environnement (Vercel + `.env` local)

| Variable | Rôle |
|---|---|
| `DATABASE_URL` | Postgres Neon avec `?schema=soleya` (les tables de l'admin vivent dans leur propre schéma : `prisma db push` de `apps/api` ne les touche pas) |
| `ADMIN_PASSWORD` | Mot de passe de `/admin` |
| `ADMIN_SESSION_SECRET` | Secret de signature des cookies (≥ 16 caractères, `openssl rand -hex 32`) |

Voir `.env.example`. En local : `npm run db:push`, `npm run db:seed`, puis `npm run dev:api` + `npm run dev`.

## Modifier le contenu

Tout est dans `src/content/site.ts` : identité et coordonnées, réassurance, catégories, produits (prix, coloris, pointures, badge), témoignages, FAQ, pages légales, mention de pied de page. `src/content/site.ts` sert aussi de **catalogue de départ** : une fois l'API disponible, le catalogue affiché vient de la base (géré depuis `/admin`).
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
- **Fonctions serverless** : `api/index.ts` (route `/api`). `vercel.json` réécrit `/api/:path*` → `/api` pour que toutes les routes de l'API arrivent dans la même fonction. `postinstall` lance `prisma generate` (moteur `rhel-openssl-3.0.x`).
- ⚠️ `package.json` porte `"type": "module"` : Vercel compile alors chaque fonction **en ESM, sans bundling**. Les imports relatifs doivent donc porter l'extension `.js` (`import { prisma } from './db.js'`, TS résout vers `db.ts`) — sinon la fonction déployée échoue (`FUNCTION_INVOCATION_FAILED` ou `ERR_MODULE_NOT_FOUND`). Le projet doit aussi être réglé sur Node **24.x** (Vercel → Project Settings), une version invalide (26.x) fait échouer toutes les fonctions.
- `vercel.json` fournit le rewrite SPA : toutes les routes hors `assets/`, `images/`, `api/` et `favicon.svg` servent `/index.html` (donc `/admin` répond directement).
- Variables d'environnement Vercel (Production + Preview) : `DATABASE_URL`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`.
- Les photographies produits sont servies en statique depuis `public/images/products/` (copiées dans `dist/images/products/`) ; la CSP autorise `img-src 'self' data:`. Les photos téléversées passent par `/api/image/:id`.

## Structure

```
api/
└── index.ts                 # entrée serverless (/api/*)
server/                      # handler API (auth, validation, stats, Prisma) — code hors api/
prisma/                      # schema.prisma (schéma Postgres « soleya ») + seed.ts
scripts/                     # sync-design-system.mjs, dev-api.mts, seed.mts
src/
├── App.tsx, main.tsx, theme.ts, index.css
├── assets/fonts/            # Fraunces (woff2, licence OFL)
├── admin/                   # AdminLogin, AdminDashboard, AdminProducts, ProductFormDialog, api, imageResize
├── catalog/CatalogProvider.tsx  # catalogue vivant (/api/products, repli statique)
├── components/
│   ├── layout/              # Header, MobileCta, Footer
│   ├── sections/            # Hero, Reassurance, Collection, ProductCard, Boutique, Avis, Faq
│   ├── legal/               # LegalPage (gabarit des 3 pages)
│   └── ui/                  # Icon, Logo, ProductImage, Rating, Reveal, SectionHeading
├── content/site.ts          # contenu éditable + catalogue de départ
├── lib/                     # whatsapp, hours, catalog (filtres/stock), products (normalisation API), format, color, scroll
├── pages/                   # HomePage, AdminPage + 3 pages légales
└── test/                    # Vitest : theme, content, whatsapp, hours, catalog, admin (50 tests)
```

## Limites connues

- **Ventes et clients du tableau de bord = jeu de démonstration** : il n'existe pas encore d'enregistrement des ventes (conversion par WhatsApp). Brancher une saisie de vente (ou un webhook) pour des chiffres réels.
- Un seul compte gérant (mot de passe partagé), limite de tentatives en mémoire (par instance serverless) ; pour plusieurs vendeurs, prévoir des comptes nominatifs.
- Pas de stock par pointure en quantité (seulement disponible / rupture) ; pas de panier ni de paiement en ligne.
- Carte dépendante du réseau (tuiles OSM) — repli texte prévu.
- Unilingue français, pas de PWA/hors-ligne.
- Captures de référence : `screenshots/` (desktop 1440×900 + mobile 375×812).
