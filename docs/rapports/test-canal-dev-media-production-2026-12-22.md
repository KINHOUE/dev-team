# Test du canal Dev ↔ Média — production des assets sur brief (BM-20261222-todo-01)

- **Date** : 2026-12-22
- **Auteur** : `video` (carte `t_c3605174`, board `default`)
- **Objet** : produire les livrables 1 à 6 du brief `BM-20261222-todo-01` (`assets/media/todo/briefs/todo_brief_icones-pwa-partage_-_v01.md`), déposés par `dev-web` (`t_60d7b5fd`), et remonter les manques de format constatés côté production.
- **Résultat** : 6/6 fichiers livrés dans `assets/media/todo/livrables/`, vérifiés par outil. Le livrable 7 (texte de partage) relève de `marketing` et n'est pas produit ici.

## 1. Livrables produits et preuves

| # | Fichier (`assets/media/todo/livrables/`) | Format / dimensions (`file` + Pillow) | Poids | Preuves |
|---|---|---|---|---|
| 1 | `todo_logo_icone-master_-_v01.svg` | SVG, `viewBox="0 0 512 512"`, balises `rect,circle,path,linearGradient,stop,defs,svg` ; 0 `<text>`, 0 `<image>`, 0 police | 888 o (≤ 20 Ko) | rendu Chrome identique au PNG (`preuve_svg_rendu-chrome.png`) ; couleurs `#4f46e5`, `#4338ca`, `#ffffff` |
| 2 | `todo_logo_icone-pwa-192_1x1_v01.png` | PNG RGBA 192×192, alpha 0–255, 1 384 px transparents (3,8 %, coins), 4 coins alpha=0 | 7 303 o (≤ 150 Ko) | `preuve_planche_icones_taille-reelle.png` |
| 3 | `todo_logo_icone-pwa-512_1x1_v01.png` | PNG RGBA 512×512, alpha 0–255, 10 400 px transparents (4,0 %, coins) | 22 404 o (≤ 150 Ko) | idem |
| 4 | `todo_logo_icone-maskable-512_1x1_v01.png` | PNG RGBA 512×512, alpha = 255 partout (0 px transparent) ; motif : rayon max 152,1 px < 204,8 px (cercle 80 %), 0 px hors zone, marge 52,7 px | 19 852 o (≤ 150 Ko) | `preuve_maskable-512_zone-securite.png` (zone + rendu masqué en cercle) |
| 5 | `todo_logo_icone-apple-180_1x1_v01.png` | PNG RGB 180×180, 0 px transparent (pas de canal alpha) | 5 848 o (≤ 150 Ko) | `preuve_planche_icones_taille-reelle.png` |
| 6 | `todo_visuel_partage-og_-_v01.png` | PNG RGB 1200×630 | 119 131 o (116,3 Ko ≤ 400 Ko) | `preuve_og_apercu-600px.png` ; capture recadrée (92, 64, 1146, 563) → 1054×499 : e-mail et barre de défilement hors cadre |

Contrôles complémentaires :

- **Palette (critère 9)** : chaque pixel des 4 icônes est un mélange `#ffffff` / dégradé `#4f46e5 → #4338ca` — écart max au modèle **0,84/255**. OG : `#09090b` (fond), halo vers `#1e1b4b`, `#18181b` (carte), `#27272a` (bord), `#4f46e5` (bouton/barre), `#f4f4f5`/`#a1a1aa` (textes), `#1e1b4b`/`#a5b4fc` (pastille), `#ffffff` (texte bouton). La capture est l'asset fourni (ses couleurs propres sont hors règle palette, cf. P8/P9).
- **Contrastes WCAG** : motif `#ffffff` / `#4f46e5` = **6,29:1** ; / `#4338ca` = **7,90:1** ; texte `#f4f4f5` / `#09090b` = **18,10:1** ; atténué `#a1a1aa` / `#09090b` = **7,76:1** ; bouton `#ffffff` / `#4f46e5` = **6,29:1** ; pastille `#a5b4fc` / `#1e1b4b` = **8,02:1**. Tous ≥ 4,5:1.
- **Lisibilité 48 px** : `preuve_icone_48px_et_32px_x4.png` (48 px et 32 px réels, agrandis ×4, sur fond sombre et clair). Trait de l'anneau ≈ 3,9 px et de la coche ≈ 4,1 px à 48 px.
- **Rapport brut** : `rapport-verification.txt` (sorties `file`/Pillow/contrastes).
- **Sources** (workspace de la carte) : `gen_icons.py`, `gen_og.py`, `verify.py` — géométrie unique pour SVG et PNG.

## 2. Choix de conception

- **Symbole unique** : anneau = pièce (finances) + coche = tâche faite. Blanc `#ffffff` sur dégradé diagonal `#4f46e5 → #4338ca` (tokens `accent` → `accentHover`).
- **Géométrie (repère 512)** : anneau centré (256,256), rayon extérieur 152, épaisseur 42 (rayon du trait 131) ; coche `M194 258 L236 302 L320 212`, épaisseur 44, extrémités/jonctions arrondies ; coins arrondis `rx=112` pour les versions « any » ; maskable et Apple plein cadre (c'est la plateforme qui masque).
- **Visuel de partage** : icône 84 px (haut gauche) ; « Mon Budget » Segoe UI Bold 72 px `#f4f4f5` ; barre d'accent 76×8 `#4f46e5` ; accroche sur 2 lignes « Vos dépenses, vos budgets, / vos tâches — au même endroit. » (30 px, `#a1a1aa`) ; pastille « Saisie vocale incluse » (`#a5b4fc` sur `#1e1b4b`, bord `#4f46e5`, micro vectoriel) ; bouton « Essayer sur le web » (`#ffffff` sur `#4f46e5`) ; carte capture 620×304 (`#18181b`, bord `#27272a`, coins 18 px) à droite.
- **Police** : Segoe UI locale, aucun téléchargement — `C:\Windows\Fonts\segoeuib.ttf` (Bold 72), `seguisb.ttf` (Semibold 21/22), `segoeui.ttf` (Regular 30). `Inter` absente (confirmé).
- **Rendu** : Pillow 13.0.0, suréchantillonnage ×8 puis moyenne de zones (BOX) → bords lisses sans dépassement de couleur ; aucun outil payant, 0 € dépensé.

## 3. Écarts et limites

- Livrable 7 (`todo_copy_partage_-_v01.md`) : périmètre `marketing`, aucune carte créée par le canal (voir P4).
- Le rayon du motif maskable (152,1 px) occupe 74 % du rayon de sécurité (204,8 px) : le brief ne fixe pas de remplissage minimal (voir P6).
- Les images de preuve ne sont pas dans `livrables/` (le README l'interdit) : elles sont attachées à la carte `t_c3605174` (voir P5).
- `.gitkeep` préexistant dans `livrables/` laissé intact.

## 4. Manques de format constatés côté production (pour media-lead)

### P1 — Aucun moyen de rendu SVG → PNG dans l'environnement (majeur)
Le brief demande un master SVG « formes vectorielles uniquement » et des PNG dérivés, avec pour outils « Pillow, Node/Remotion, FFmpeg, p5.js ». Aucun rasteriseur SVG n'est installé (pas d'Inkscape, rsvg, cairosvg, ni outil prévu pour cela). J'ai donc produit SVG et PNG depuis le **même script géométrique** (constantes partagées), et vérifié le SVG par rendu Chrome. Le brief devrait : soit imposer « master SVG = source unique » et nommer le rasteriseur, soit écrire que le PNG peut être généré indépendamment à géométrie identique (avec preuve de concordance).

### P2 — Police de repli non spécifiée par fichier (moyen)
« utiliser une police disponible localement (ex. Segoe UI, DejaVu Sans) » ne donne ni chemin ni graisse. Utilisé : `segoeuib.ttf` (Bold), `seguisb.ttf` (Semibold), `segoeui.ttf` (Regular) dans `C:\Windows\Fonts`. Recommandation : tableau de polices de repli (fichier + licence) dans `_commun/fonts/` ou dans `docs/brief-media.md`, cité par chemin exact comme le demande `_commun/README.md`.

### P3 — « Aucune autre teinte » vs dégradé entre deux tokens (moyen)
Le §5 autorise `accent #4f46e5` « ou `#4338ca` en dégradé » et le critère 9 dit « aucune autre teinte ». Un dégradé produit par définition des valeurs intermédiaires. Écrire explicitement que les dégradés entre deux tokens sont autorisés et donner la méthode de preuve retenue : chaque pixel doit être un mélange motif/dégradé (ici écart max 0,84/255).

### P4 — Circulation et traçabilité des cartes (moyen)
Cette carte (`t_c3605174`) a été créée sur le board `default`, assignée directement à `video`, **sans lien de parenté** avec la carte parente `t_a5758e80` (board `media`, `media-lead`) et sans ID de brief dans son corps. Le circuit de `docs/brief-media.md` prévoit : carte parente `media-lead` → cartes filles `video` et `marketing`. Conséquence : le livrable 7 n'a aucune carte, et le parent ne voit pas les cartes filles qui le concernent. Recommandation : `media-lead` crée les cartes filles avec `parents=[t_a5758e80]`, chacune citant `BM-20261222-todo-01` et le chemin du brief.

### P5 — Pas de dossier pour les preuves visuelles (mineur)
Les critères 4, 5 et 8 exigent des preuves visuelles (rendu masqué, aperçu 48 px, aperçu réduit) alors que `assets/media/README.md` dit « seuls les fichiers finaux dans `livrables/` ». Preuves attachées à la carte. Recommandation : créer `<projet>/preuves/` (ou `_commun/preuves/`) dans la convention, ou acter que les preuves vivent en pièces jointes kanban.

### P6 — Maskable : zone de sécurité sans taux de remplissage (mineur)
Le critère 4 dit seulement « le motif tient dans le cercle central de 80 % ». Mon motif s'arrête à 152,1 px du centre (marge 52,7 px). Documenter une plage conseillée (ex. motif entre 65 % et 85 % du rayon de sécurité) pour éviter des icônes trop petites ou trop grandes d'un agent à l'autre.

### P7 — Pas de règle de lisibilité chiffrée pour l'icône (mineur)
Le critère 5 dit « lisible à 48 px » sans seuil. Règle appliquée : épaisseur de trait ≥ 4 px à 48 px (ici 42–44/512) et une seule forme. Recommandation : ajouter 2–3 règles chiffrées au modèle de brief (épaisseur mini, une seule idée, contraste ≥ 4,5:1 déjà présent).

### P8 — Capture : « masquée ou recadrée » sans méthode (mineur)
Ni méthode de masquage ni exigence de reconnaissance. Appliqué : recadrage de l'en-tête (y=64) — e-mail hors cadre ; barre de défilement exclue (x1=1146). Préciser dans le modèle : recadrage autorisé, zone à exclure indiquée, et que les couleurs de la capture (asset fourni) ne sont pas soumises au critère 9.

### P9 — Rôle du tableau §4 « Agent » à clarifier (mineur)
Le tableau §4 attribue 6 lignes à `video` et 1 à `marketing`, alors que le circuit dit que `media-lead` découpe. Préciser que le tableau §4 sert de base au découpage (une carte fille par agent) et que chaque carte reprend ses lignes.

### P10 — Nommage imposé par le brief (mineur, confirme F3 de dev-web)
Les noms imposés (`..._icone-pwa-192_1x1_v01.png`, `..._partage-og_-_v01.png`) sont passés tels quels dans `livrables/` ; aucun outil ne vérifie la conformité des noms livrés (taille dans le sujet, `-_` pour l'og). Un `scripts/verify-brief.mjs` (proposition F10 de dev-web) pourrait aussi contrôler les livrables.

## 5. Ce qui a bien marché

- Brief autoportant : 20 valeurs de tokens, noms exacts, critères vérifiables → production sans aucune question au demandeur.
- Entrées réelles et exploitables : capture 1252×563 conforme, icône actuelle 512×512.
- Séparation nette sources (workspace) / livrables (`assets/media/todo/livrables/`).
- Critères d'acceptation cochables par outil (dimensions, alpha, poids, contrastes, palette).

## 6. Suite

- `media-lead` : vérifier les 6 fichiers dans `livrables/`, compléter la carte parente `t_a5758e80` (chemins + preuves + artifacts), créer la carte fille `marketing` pour le livrable 7, corriger `docs/brief-media.md` / `_modele/` (P1–P10, F1–F10).
- `dev-web` : intégrer les fichiers dans `apps/web` (manifest, `og:` dans `index.html`) après clôture de la carte parente ; aligner `theme_color` sur `accent` (F7).
