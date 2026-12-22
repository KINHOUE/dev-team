# Intégration — icônes PWA et visuel de partage (apps/web)

- **Carte** : `t_43f149ac` (dev-web, board `default`)
- **Source** : `assets/media/todo/livrables/` — brief `BM-20261222-todo-01` (livrables 1 à 6, agent video)
- **Date** : 2026-12-22

## Ce qui a été intégré

Les 6 livrables vidéo sont copiés dans `apps/web/public/` par un script reproductible
(`npm run icons:sync` → `scripts/sync-media-assets.mjs`), qui contrôle dimensions PNG
(en-tête IHDR), type RGBA et `viewBox` du SVG avant chaque copie. Les livrables source
ne sont pas modifiés.

| Livrable Média | Fichier web | Contrôle | Poids | sha256 (12) |
| --- | --- | --- | --- | --- |
| `todo_logo_icone-pwa-192_1x1_v01.png` | `public/pwa-192x192.png` | 192×192 RGBA, alpha 0/255 | 7 303 o | `47cded012401` |
| `todo_logo_icone-pwa-512_1x1_v01.png` | `public/pwa-512x512.png` | 512×512 RGBA, alpha 0/255 | 22 404 o | `ba88bf7f1eca` |
| `todo_logo_icone-maskable-512_1x1_v01.png` | `public/maskable-512x512.png` | 512×512, alpha 255 partout | 19 852 o | `b00ad2d34198` |
| `todo_logo_icone-apple-180_1x1_v01.png` | `public/apple-touch-icon.png` | 180×180, alpha 255 partout | 5 848 o | `4af0f17c1a75` |
| `todo_logo_icone-master_-_v01.svg` | `public/favicon.svg` | viewBox `0 0 512 512`, sans `<text>`/`<image>` | 888 o | `cf9b5f32ddb3` |
| `todo_visuel_partage-og_-_v01.png` | `public/og-image.png` | 1200×630 RGB | 119 131 o | `2b96d7829749` |

Les sha256 de `public/` et `dist/` sont identiques à ceux des livrables.

## Fichiers modifiés

- `apps/web/index.html` : icônes (`favicon.svg`, PNG 192/512, apple-touch-icon 180),
  `theme-color` `#4f46e5`, `meta description` alignée sur l'accroche, et balises
  Open Graph / X complètes (`og:type`, `og:site_name`, `og:locale`, `og:url`,
  `og:title`, `og:description`, `og:image` + `type/width/height/alt`,
  `twitter:card=summary_large_image`, `twitter:title/description/image/image:alt`).
  `og:image` et `twitter:image` sont en URL absolue :
  `https://web-blond-zeta-0qhsvs6qxj.vercel.app/og-image.png`.
- `apps/web/vite.config.ts` : `theme_color: '#4f46e5'`, `background_color: '#09090b'`
  (tokens `accent` / `background` du thème dark), description du manifest alignée,
  `purpose: 'any'` explicite sur les icônes 192/512, `og-image.png` exclu du précache
  (`globIgnores`), `includeManifestIcons: false` (les icônes étaient injectées deux fois
  dans le précache ; le précache passe de 17 entrées dont 5 doublons à 12 entrées uniques).
- `apps/web/scripts/sync-media-assets.mjs` (nouveau) + `package.json` (`icons:sync`) :
  synchronisation reproductible livrables Média → `public/`.
- `apps/web/scripts/generate-icons.py` : **supprimé** (générateur provisoire à trois
  barres, couleurs `#6366f1` hors token, remplacé par les icônes Média).
- `apps/web/README.md` : section « Icônes PWA et partage social » (mapping, commande,
  URL og).
- `apps/web/.vercel/output/static/` (ignoré par git) : resynchronisé depuis `dist/`
  pour qu'un futur `vercel deploy --prebuilt` n'envoie pas les anciennes icônes.

## Preuves d'exécution

### `npm run build` (apps/web)

```
tsc --noEmit && vite build  →  ✓ built in 6.59s
PWA v2.0.0 — mode injectManifest — precache 12 entries (324.55 KiB)
files generated: dist/sw.js
```

### `npm run verify` (racine)

```
=== Résultat verify ===
OK   design-system: typecheck (3.4s)
OK   web: typecheck (5.6s)
OK   web: build (14.0s)
OK   api: typecheck (6.5s)
OK   api: tests (68.8s)      # 7 fichiers, 42 tests passés
OK   api: build (5.6s)
OK   mobile: typecheck (6.8s)
```

### Contrôle de l'intégration (`verify_integration.py`, 95/95 OK)

- manifest `dist/manifest.webmanifest` : `theme_color=#4f46e5`,
  `background_color=#09090b`, icônes `pwa-192x192.png` (any, 192×192),
  `pwa-512x512.png` (any, 512×512), `maskable-512x512.png` (maskable, 512×512),
  tailles réelles conformes.
- `dist/index.html` : 11 balises `og:*` + 5 `twitter:*`, `og:title` = 30 caractères,
  `og:description` = 79 caractères, `og:image` absolue 1200×630, `twitter:image == og:image`.
- `dist/sw.js` : précache 12 entrées / 12 uniques ; contient les 4 icônes + `favicon.svg` ;
  ne contient ni `og-image.png` ni `design.html`.
- Pillow : 192/512 RGBA avec transparence (alpha min 0), maskable/apple/og opaques
  (alpha min 255), dimensions exactes.

### Test HTTP (`vite preview --port 4173`, dist)

```
/                     200 text/html               2937 o
/manifest.webmanifest 200 application/manifest+json 570 o
/pwa-192x192.png      200 image/png                7303 o
/pwa-512x512.png      200 image/png               22404 o
/maskable-512x512.png 200 image/png               19852 o
/apple-touch-icon.png 200 image/png                5848 o
/og-image.png         200 image/png              119131 o
/favicon.svg          200 image/svg+xml             888 o
/design.html          200 text/html                 656 o
```

sha256 des fichiers récupérés via HTTP identiques aux livrables (og-image, 512, maskable).

## Limites / suite

- **Livrable 7 (texte de partage, marketing)** non encore livré : la carte
  `t_8a279f99` est `ready`. En attendant, `og:title` = « Mon Budget — Finances & Tâches »
  et `og:description` = « Vos dépenses, vos budgets, vos tâches — au même endroit.
  Saisie vocale incluse. » (accroche du brief §6, 30 et 79 caractères, dans les limites
  60/155). À remplacer par la copy marketing à réception — seules les balises
  `og:title`, `og:description`, `twitter:title`, `twitter:description`,
  `og:image:alt`, `twitter:image:alt` de `index.html` et le `description` du manifest
  sont concernés.
- **Aucun déploiement en production** : rebuild local + vérifications seulement.
  La mise en production exige l'autorisation humaine et le passage des portes
  `revue de conformité → QA → secu` (AGENTS.md §9, docs/conventions-pipeline.md §4).
- `og:url` et `og:image` pointent sur l'alias de production actuel
  (`web-blond-zeta-0qhsvs6qxj.vercel.app`) en dur dans `index.html`.
