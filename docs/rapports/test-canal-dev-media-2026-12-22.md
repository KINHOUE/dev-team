# Test du canal Dev ↔ Média — émission d'un brief réel (BM-20261222-todo-01)

- **Date** : 2026-12-22
- **Auteur** : dev-web (carte `t_60d7b5fd`, board `default`)
- **Objet** : émettre un vrai brief avec le format livré par media-lead (`docs/brief-media.md` + `assets/media/`) et remonter les frictions.
- **Résultat** : brief émis et carte parente créée sur le board `media` (`t_a5758e80`, assignee `media-lead`, statut `ready`). Format globalement utilisable ; 10 frictions document ci-dessous, dont 4 à corriger en priorité.

## 1. Ce qui a été produit

| Élément | Chemin / id | Preuve |
|---|---|---|
| Dossier projet | `assets/media/todo/` (`briefs/`, `entrees/`, `livrables/`) | créé avec `_modele` comme référence ; `_modele` non modifié |
| Entrée 1 — icône actuelle | `assets/media/todo/entrees/todo_logo_icone-actuelle_1x1_v01.png` | PNG 512×512 RGBA, md5 `6f3e297761e1b29cb700dd3f242478c7` = copie exacte de `apps/web/public/pwa-512x512.png` |
| Entrée 2 — capture prod | `assets/media/todo/entrees/todo_capture_ecran-finances_-_v01.png` | PNG 1252×563 RGB, md5 `43af63460bdc3168c3509b2a2aaea2c4` = copie exacte de `docs/todo/screenshots-qa/finance-prod-v2.png` |
| Brief | `assets/media/todo/briefs/todo_brief_icones-pwa-partage_-_v01.md` | ID `BM-20261222-todo-01`, 10 sections, 7 livrables, 12 critères d'acceptation vérifiables |
| Carte parente | board `media`, `t_a5758e80` | titre `[BM-20261222-todo-01] Icônes PWA & visuel de partage — Mon Budget`, assignee `media-lead`, statut `ready` |
| Couleurs citées dans le brief | `resolveTheme('dark')` de `packages/design-system` | 20 valeurs extraites par exécution (esbuild + node), `accent = #4f46e5` |

## 2. Checklist §4 appliquée au brief émis

- [x] ID, demandeur, échéance renseignés (`BM-20261222-todo-01`, `dev-web`, `sans urgence`)
- [x] Objectif en une phrase, cible et langue claires
- [x] Chaque livrable a un type, un format, une durée/longueur (`—` pour les images) et un agent (`video` ×6, `marketing` ×1)
- [x] Assets cités existent réellement dans `entrees/` (les 2 fichiers contrôlés sur disque)
- [x] Budget précisé (0 €), aucun achat implicite
- [x] Critères d'acceptation vérifiables (dimensions, alpha, safe zone, poids, nb de caractères)
- [x] Rien d'irréalisable avec les outils installés (Pillow, Node/Remotion, FFmpeg, p5.js ; pas de Manim)

## 3. Frictions (par ordre de gravité)

### F1 — Le modèle de brief standard n'existe pas comme fichier dans `_modele/` (majeur)
`assets/media/_modele/briefs/` ne contient que `_modele_brief_storyboard.md`. Le modèle de brief standard n'existe qu'en bloc de code dans `docs/brief-media.md` §3 : on le copie à la main, avec un vrai risque d'oublier une section ou une colonne (et de se faire bloquer par media-lead).
**Correctif proposé** : ajouter `assets/media/_modele/briefs/_modele_brief_media.md` (le bloc §3) et faire pointer §3 dessus.

### F2 — Contradiction de nommage du brief entre §3 et §5 (majeur)
§3 : « Copier dans `assets/media/<projet>/briefs/<projet>_brief_<sujet>_v01.md` » (4 parties, pas de format). §5 : « Format unique pour tous les fichiers de `assets/media/` : `<projet>_<type>_<sujet>_<format>_v<NN>.<ext>` », avec l'exemple de brief `todo_brief_demo-finances_-_v01.md` (5 parties, format `-`).
**Contournement appliqué** : §5 → `todo_brief_icones-pwa-partage_-_v01.md`.
**Correctif proposé** : aligner §3 sur §5 (le brief suit la convention unique).

### F3 — La convention de nommage ne gère ni les tailles fixes ni le ratio og (majeur)
La partie `format` est un ratio ou une plateforme (`9x16`, `16x9`, `1x1`, `linkedin`, `x`). Conséquences :
- les 4 icônes carrées (192, 512, maskable 512, Apple 180) partagent le ratio `1x1` : quatre fichiers différents, même début de nom ;
- 1200×630 (ratio 1,91:1) n'a aucun `format` documenté.
**Contournement appliqué** : la taille passe dans le `sujet` (`todo_logo_icone-pwa-192_1x1_v01.png`, `..._maskable-512_...`, `..._apple-180_...`) et `-_` pour le visuel og (`todo_visuel_partage-og_-_v01.png`). Les noms exacts sont imposés dans le brief pour que Dev et Média soient d'accord.
**Correctif proposé** : documenter `format = <L>x<H>` pour les fichiers à taille fixe (ex. `192x192`, `1200x630`) et ajouter `og` / `1.91x1` à la liste ; préciser que la taille en px prime sur le ratio pour une icône ou une og:image.

### F4 — Colonne « Durée / longueur » inapplicable aux images (mineur)
Le tableau §4 exige une valeur par livrable ; un PNG ou un SVG n'a ni durée ni longueur. **Contournement** : `—`. **Correctif** : documenter la valeur « — » (sans objet) ou renommer la colonne « Durée / longueur / taille ».

### F5 — Les tokens du design system ne sont pas consommables par Média (majeur)
§5 exige « uniquement via les tokens du design system, pas de valeurs en dur », mais les tokens n'existent qu'en TypeScript (`packages/design-system/src/tokens/colors.ts`, `src/theme/build.ts`, `presets.ts`) : aucun export JSON ou CSS versionné. `video` et `marketing` travaillent avec Pillow, FFmpeg ou Remotion et ne peuvent pas lire du TS.
**Contournement appliqué** : le thème `dark` a été résolu par exécution (`resolveTheme('dark')`) et les 20 valeurs recopiées dans le brief (§5). Ce tableau sera périmé au premier changement de token.
**Correctif proposé** : générer et versionner un `tokens.json` (script `npm run export-tokens` ou équivalent, p. ex. `packages/design-system/tokens.json`) contenant les 7 presets résolus, et le citer dans `docs/brief-media.md` §5 à la place du renvoi au code TS.

### F6 — Aucune police dans `_commun/fonts/` et `Inter` introuvable sur le poste (majeur pour tout livrable texte)
Le design system met `Inter` en tête de pile typographique. Vérifié le 2026-12-22 : `assets/media/_commun/fonts/` ne contient que `.gitkeep` ; aucun `.ttf/.otf/.woff2` dans le repo ; `Inter` absente de `C:\Windows\Fonts` et de `%LOCALAPPDATA%\Microsoft\Windows\Fonts`. Tout rendu texte (visuel de partage, vignette) tombera sur une police de repli non maîtrisée.
**Contournement appliqué** : le brief autorise une police locale (Segoe UI, DejaVu Sans) avec preuve du nom, et interdit tout téléchargement.
**Correctif proposé** : déposer `font_inter_*-v01.ttf` (OFL) + fichier `LICENSE` dans `_commun/fonts/` (la règle de licence est déjà écrite dans `_commun/README.md`) ; sinon, désigner la police de repli officielle dans la doc.

### F7 — `theme_color` du manifest et script d'icônes ≠ token `accent` (moyen, côté Dev)
`apps/web/vite.config.ts` : `theme_color: '#6366f1'` (indigo 500) ; `apps/web/scripts/generate-icons.py` : `#6366f1 → #4338ca` en dur ; token `accent` du thème `dark` : `#4f46e5` (indigo 600), `accentHover` `#4338ca`. La doc interdit les valeurs en dur alors que la PWA en contient.
**Décision dans le brief** : accent de référence `#4f46e5` → `#4338ca`, motif `#ffffff`. **Suite côté Dev (hors de cette carte)** : aligner `theme_color` et `generate-icons.py` sur `resolveTheme('dark')` ; à ouvrir en carte `dev-web`.

### F8 — Pas de champ « carte d'origine » ni « projet » dans le modèle (moyen)
Le brief vit dans le repo, la carte parente sur le board `media`, et `docs/conventions-pipeline.md` §5 impose `Origine : t_xxxx` dans le corps de la carte. Le modèle §3 n'a aucun champ prévu pour cela (ni pour le slug projet, seulement déductible du chemin).
**Appliqué** : ligne ajoutée à la main `Origine (carte Dev) : t_60d7b5fd` dans le brief et dans le corps de la carte `t_a5758e80`. **Correctif** : ajouter « Origine (carte Dev) » et « Projet (slug) » au modèle.

### F9 — `_modele/` contient un modèle dans `briefs/`, ce qui pollue la copie (mineur)
`assets/media/README.md` : « pour un nouveau projet, copier `_modele/` en `<projet>/` ». Or `_modele/briefs/` contient `_modele_brief_storyboard.md` : la copie dépose un modèle de storyboard dans les briefs du projet.
**Contournement appliqué** : création manuelle des 3 dossiers + `.gitkeep` dans `livrables/`. **Correctif** : déplacer les modèles hors de `_modele/briefs/` (ex. `_modeles/` à la racine) ou documenter la copie avec exclusion.

### F10 — Checklist §4 sans outil de vérification (mineur)
« Assets cités existent réellement dans `entrees/` » se vérifie à la main (j'ai contrôlé les 2 chemins sur disque). Rien ne signale un fichier cité manquant ou un champ obligatoire vide.
**Proposition** : un `scripts/verify-brief.mjs` (chemins cités existants, sections obligatoires non vides, nom de fichier conforme §5, ID cohérent avec la date) appelé par `npm run verify` ou une commande dédiée.

## 4. Ce qui a bien marché

- Circuit « un brief = une carte parente sur le board `media`, assignee `media-lead`, corps = chemin du brief + résumé 3 lignes » : clair, appliqué tel quel, carte `t_a5758e80` créée en `ready`.
- ID `BM-AAAAMMJJ-<projet>-<nn>` : sans ambiguïté, repris dans le titre de la carte.
- Checklist §4 : applicable telle quelle, 7 points cochables sans interprétation.
- `_commun/` (règles de droits par type, nommage sans projet) et `assets/media/.gitignore` (médias lourds hors git) : cohérents.
- La frontière « Média ne touche pas à `apps/` ni `packages/` » est nette et a évité toute ambiguïté sur qui produit quoi.

## 5. Suite

- media-lead : corriger F1, F2, F3, F5, F6 (doc + `_modele/` + `_commun/fonts/`) ; F4, F8, F9, F10 sont des améliorations légères.
- dev-web (hors cette carte) : F7 — aligner `theme_color` et `generate-icons.py` sur les tokens du design system.
- Le brief `BM-20261222-todo-01` reste valable en l'état : les contournements (noms exacts, valeurs de tokens, police de repli) sont écrits dans le brief.
