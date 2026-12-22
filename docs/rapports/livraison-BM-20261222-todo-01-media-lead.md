# Livraison Média — BM-20261222-todo-01 (icônes PWA & visuel de partage — Mon Budget)

- **Carte parente** : `t_a5758e80` (board `default`, media-lead) — origine Dev `t_60d7b5fd`
- **Brief** : `assets/media/todo/briefs/todo_brief_icones-pwa-partage_-_v01.md` — **recevable** (checklist §4 : OK, `verify-brief.mjs` → 7 livrables, 7 noms conformes, 5 assets présents, 12 critères)
- **Date** : 2026-12-22
- **Statut** : livrables 1 à 6 livrés et vérifiés ; livrable 7 (texte de partage) confié à `marketing` (carte `t_8a279f99`, `parents=[t_a5758e80]`).

## 1. Vérification des livrables (media-lead, 2026-12-22)

Fichiers dans `assets/media/todo/livrables/`, vérifiés par Pillow 13 + lecture du SVG (indépendamment du rapport de `video`) :

| # | Fichier | Vérifié | Poids |
|---|---|---|---|
| 1 | `todo_logo_icone-master_-_v01.svg` | `viewBox="0 0 512 512"`, aucun `<text>`, `<image>`, ni police ; couleurs `#4f46e5`, `#4338ca`, `#ffffff` | 888 o ≤ 20 Ko |
| 2 | `todo_logo_icone-pwa-192_1x1_v01.png` | PNG RGBA 192×192, coins à alpha 0, 1 668 px non opaques dont 1 384 à alpha 0 | 7 303 o |
| 3 | `todo_logo_icone-pwa-512_1x1_v01.png` | PNG RGBA 512×512, coins à alpha 0 | 22 404 o |
| 4 | `todo_logo_icone-maskable-512_1x1_v01.png` | PNG RGBA 512×512, alpha min = 255 (0 px transparent) ; rayon max du motif 152,1 px < 204,8 px | 19 852 o |
| 5 | `todo_logo_icone-apple-180_1x1_v01.png` | PNG RGB 180×180, 0 px transparent | 5 848 o |
| 6 | `todo_visuel_partage-og_-_v01.png` | PNG RGB 1200×630 (ratio 1,905) ; titre « Mon Budget » et accroche lisibles, capture présente, **aucune adresse e-mail visible** (recadrée) | 119 131 o ≤ 400 Ko |

Preuves : `assets/media/todo/preuves/` (`preuve_icone_48px_et_32px_x4.png` — lisible à 48 px, `preuve_maskable-512_zone-securite.png`, `preuve_og_apercu-600px.png`, `preuve_planche_icones_taille-reelle.png`, `preuve_svg_rendu-chrome.png`, `rapport-verification.txt`). Source : pièces jointes de `t_c3605174` (rapport complet `docs/rapports/test-canal-dev-media-production-2026-12-22.md`).

Écarts : aucun sur les critères 1 à 9 et 12 du brief. Critère 10 (texte) → en attente du livrable 7. Critère 11 (preuves) : satisfait par ce rapport + `preuves/`.

## 2. Circuit — anomalies constatées et traitement

- **A1** : la carte `video` (`t_c3605174`) a été créée par dev-web sur `default`, sans parent ni ID de brief (hors circuit). Traitement : travail conforme accepté après vérification (pas refait) ; carte fille `marketing` créée par media-lead (`t_8a279f99`, `parents=[t_a5758e80]`). Règle ajoutée dans `docs/brief-media.md` §1.
- **A2** : livrable 7 (marketing) n'avait aucune carte → carte `t_8a279f99` créée.
- **A3** : board des cartes Média — la carte parente émise par dev-web est sur `default` (au lieu de `media`). Les cartes filles sont créées sur `default` pour que le lien `parents` et le dispatcher fonctionnent ; la règle « board `media` » reste la cible, à appliquer dès que le dispatcher du board `media` prendra les cartes de ce circuit.

## 3. Corrections de la doc (retours F1–F10 dev-web + P1–P10 video)

Toutes appliquées dans `docs/brief-media.md` (v2), `assets/media/_modele/`, `assets/media/README.md`, `assets/media/_commun/README.md` :

| Retour | Correction |
|---|---|
| F1 | modèle fichier `assets/media/_modele/briefs/_modele_brief_media.md` (le §3 y renvoie) |
| F2 | §3 : chemin `assets/media/<projet>/briefs/<projet>_brief_<sujet>_-_v01.md` (= §5, `format = -`) ; §3 bis idem (`…_brief_<sujet>-storyboard_-_v01.md`) |
| F3 | §5 : `format` = ratio \| **`<L>x<H>`** \| `og` \| plateforme \| `-` ; noms antérieurs `_v01` admis, non renommés |
| F4 | §3 / modèle : `—` pour une image dans « Durée / longueur » |
| F5 | `assets/media/_commun/tokens.json` généré par `scripts/export-tokens.mjs` (esbuild + `resolveTheme()`, 7 thèmes) ; brief cite thème + rôles ; §5 bis |
| F6 | §5 bis : tableau polices de repli (fichier + licence) ; `_commun/.gitignore` corrigé (il ignorait `*.ttf *.otf *.svg *.png` alors que le README dit « versionnés ») ; dépôt d'Inter à faire (utilisateur/Dev) |
| F7 | §1 : divergence code (manifest `theme_color`) tranchée par le brief pour le token ; carte Dev à ouvrir (hors périmètre Média) |
| F8 | champs `Projet` et `Origine (carte Dev)` ajoutés au modèle, au modèle storyboard et à la checklist §4 |
| F9 | §3/README : ne copier que le modèle voulu, jamais `_modele/` en bloc ; créer `briefs/ entrees/ livrables/ preuves/` à la main |
| F10 | `assets/media/_commun/scripts/verify-brief.mjs` (testé sur le brief todo : recevable, 1 avertissement « Projet » attendu pour un brief anté-v2) |
| P1 | §1 et §5 bis : aucun rasteriseur installé → SVG et PNG produits par le même script géométrique, preuve de concordance (rendu Chrome) |
| P2 | §5 bis : tableau polices de repli par fichier |
| P3 | §5 bis : dégradés entre deux tokens autorisés ; preuve de palette = mélange de tokens, écart ≤ 1/255 |
| P4 | §1 règle « carte hors circuit » ; cartes filles créées avec `parents` |
| P5 | dossier `<projet>/preuves/` créé (`assets/media/todo/preuves/`) et documenté §6 + README |
| P6 | §5 ter : maskable — rayon max entre 60 % et 100 % du rayon de sécurité (123–205 px pour 512) |
| P7 | §5 ter : lisible à 48 px = 1 forme, trait ≥ 4 px à 48 px (≥ 42,7 px à 512) |
| P8 | §5 bis : méthode de masquage (recadrage ou bande opaque `surface`) + exemption palette pour la capture fournie |
| P9 | §3 et §4 : colonne « Agent » = base du découpage (une carte fille par agent) |
| P10 | `verify-brief.mjs` contrôle aussi le nommage §5 des noms attendus |

## 4. Fichiers touchés

- `docs/brief-media.md` (v2)
- `assets/media/_modele/briefs/_modele_brief_media.md` (nouveau), `_modele_brief_storyboard.md` (+ `Projet`, `Origine`)
- `assets/media/README.md`, `assets/media/_commun/README.md`, `assets/media/_commun/.gitignore`
- `assets/media/_commun/tokens.json` (généré), `assets/media/_commun/scripts/export-tokens.mjs`, `verify-brief.mjs`
- `assets/media/todo/preuves/` (6 fichiers repris des pièces jointes de `t_c3605174`)
- ce rapport

## 5. Reste à faire

- livrable 7 : carte `t_8a279f99` (`marketing`)
- dépôt d'`Inter` dans `assets/media/_commun/fonts/` (OFL + `LICENSE`) — utilisateur ou Dev
- côté Dev : aligner `apps/web/vite.config.ts` (`theme_color`) et `generate-icons.py` sur les tokens `accent`/`accentHover`, et intégrer les 6 fichiers dans `apps/web/public` (hors périmètre Média)
