# Brief Média — format standard & circuit Dev ↔ Média

Ce document est la **référence unique** pour toute demande de l'unité Dev (ou de l'utilisateur) vers l'unité Média.

- **Unité Dev** : `default`, `architecte`, `dev-web`, `dev-mobile`, `qa`, `devops`, …
- **Unité Média** : `media-lead` (chef d'équipe) → `video`, `marketing`
- **Dossier d'échange** : `assets/media/` (voir `assets/media/README.md`)
- **Board** : toutes les cartes Média vivent sur le board **`media`**, jamais sur `default`.
- **Version** : v2 (2026-12-22) — intègre les retours du test du canal Dev ↔ Média (`docs/rapports/test-canal-dev-media-2026-12-22.md`, `docs/rapports/test-canal-dev-media-production-2026-12-22.md`).

---

## 1. Circuit

```
Dev (default / architecte / …)
   │ 1. copie le modèle (§3) et le remplit dans assets/media/<projet>/briefs/
   │ 2. crée UNE carte sur le board `media`, assignee = media-lead,
   │    corps = chemin du brief (+ résumé 3 lignes + Origine)
   ▼
media-lead
   │ 3. contrôle la complétude (checklist §4) ; si incomplet → kanban_block
   │    avec la liste des champs manquants (pas de devinette)
   │ 4. découpe en cartes filles : `video` (animé/image) et/ou `marketing` (texte/stratégie)
   ▼
video / marketing
   │ 5. produisent dans assets/media/<projet>/livrables/ (nommage §5)
   │ 6. vérifient (preuves dans <projet>/preuves/, §6) puis complètent leur carte
   ▼
media-lead
   │ 7. vérifie le fichier réel (existence, dimensions, format, poids, critères)
   │ 8. complète la carte parente : chemins exacts + preuves + artifacts
   ▼
Dev : récupère dans assets/media/<projet>/livrables/ et intègre
```

**Règles du circuit**

- Un seul point d'entrée : `media-lead`. Le Dev ne crée pas de carte fille `video`/`marketing` et ne s'adresse pas directement à eux.
- **Carte hors circuit** (constaté le 2026-12-22 : carte `video` créée sur `default`, sans parent, brief orphelin) : `media-lead` rattache la carte ou crée la carte manquante avec `parents=[<carte parente>]`. Le travail déjà produit et conforme est accepté tel quel (vérifié, pas refait).
- Un brief = une carte parente. Les retours de correction se font en **commentaire** sur la même carte (puis nouvelle version `_v02`), pas par une nouvelle carte.
- Une **friction de forme** (nommage, doc, outil) ne bloque pas la production si le brief est recevable : elle est notée en commentaire, le travail continue, la doc est corrigée côté `media-lead`.
- Hors périmètre Média : développement d'app, modification de code livré (`apps/`, `packages/`). Une divergence de code constatée (ex. `theme_color` du manifest ≠ token `accent`) est tranchée **par le brief** en faveur du token ; le Dev ouvre sa propre carte de correction.
- **Autorisation obligatoire** avant tout achat ou service payant (banque d'images, voix, musique, police). Le brief doit dire « budget : 0 » ou citer un plafond explicite.
- **Aucun secret** (clé, token, mot de passe, contenu `.env`) dans un brief ni dans `assets/media/`.
- Outils disponibles (vérifiés le 2026-12-22) : FFmpeg 9.0.1, Node 24 / Remotion / p5.js, Pillow 13. **Non installés** : Manim (LaTeX/Cairo) et tout rasteriseur SVG→PNG (ni Inkscape, ni `rsvg-convert`, ni ImageMagick, ni `cairosvg`) — voir §5 bis.

---

## 2. Quand utiliser quoi

| Besoin | Agent final | Livrable typique |
|---|---|---|
| Démo produit animée, intro/outro, motion design, GIF, vignette, montage court, icône/logo/visuel | `video` | `.mp4`, `.gif`, `.png`, `.svg` |
| Post réseaux, texte de vente, page d'accueil (copy), plan de lancement, stratégie growth | `marketing` | `.md` |
| Campagne complète (visuel + texte) | `video` + `marketing` | les deux |

---

## 3. Modèle de brief standard

Le modèle est un **fichier** : [`assets/media/_modele/briefs/_modele_brief_media.md`](../assets/media/_modele/briefs/_modele_brief_media.md). Le copier (ne pas recopier un bloc à la main) vers :

```
assets/media/<projet>/briefs/<projet>_brief_<sujet>_-_v01.md
```

(`format = -` : un brief n'a pas de format de sortie — convention §5. Exemple : `todo_brief_icones-pwa-partage_-_v01.md`.)

Ne copier **que** le modèle voulu : le dossier `_modele/` ne se copie pas en bloc dans un projet (le modèle storyboard n'a rien à faire dans les briefs d'un projet donné). Pour créer un projet : créer `briefs/`, `entrees/`, `livrables/`, `preuves/` à la main (squelette : `assets/media/_modele/`).

Champs d'en-tête (les champs **(obligatoire)** bloquent le démarrage s'ils sont vides) :

| Champ | Obligatoire | Remarque |
|---|---|---|
| `ID` | oui | `BM-AAAAMMJJ-<projet>-<nn>` (ex. `BM-20261222-todo-01`) |
| `Demandeur` | oui | profil Dev (`dev-web`, `architecte`, …) ou `utilisateur` |
| `Projet` | oui | slug minuscule, identique au dossier `assets/media/<projet>/` |
| `Origine (carte Dev)` | oui | `t_xxxxxxxx` (board `default`) ou « demande utilisateur » |
| `Date de demande` | oui | `AAAA-MM-JJ` |
| `Échéance` | oui | `AAAA-MM-JJ` ou « sans urgence » |
| `Priorité` | non | `basse` \| `normale` \| `haute` (défaut `normale`) |

Sections 1 à 10 : Contexte, Objectif, Cible, Livrables, Ton & style, Contenu & messages clés, Assets fournis, Contraintes, Budget, Critères d'acceptation — voir le modèle pour le détail de chacune.

**Colonne « Agent » du tableau §4** : c'est la **base du découpage**. Une valeur distincte = une carte fille (`video` et/ou `marketing`) ; chaque carte fille reprend les lignes et les critères qui la concernent. Voir §5 bis (couleurs/polices/rasterisation) et §5 ter (seuils visuels chiffrés).

---

## 3 bis. Modèle de brief storyboard (video)

Version du média spécialisée pour lancer un storyboard, puis un rendu. Le modèle est le fichier [`assets/media/_modele/briefs/_modele_brief_storyboard.md`](../assets/media/_modele/briefs/_modele_brief_storyboard.md), à copier vers `assets/media/<projet>/briefs/<projet>_brief_<sujet>-storyboard_-_v01.md` (convention §5). Les champs **(obligatoire)** bloquent le démarrage s'ils sont vides.

**Règles** : le storyboard est livré et validé avant un rendu coûteux ; chaque scène a un timecode ; aucun asset non cité ; aucun achat implicite.

---

## 4. Checklist de complétude (media-lead)

Un brief est **recevable** si :

- [ ] `ID`, `Demandeur`, `Projet`, `Origine (carte Dev)`, date, `Échéance` renseignés
- [ ] Contexte, objectif en une phrase, cible et langue clairs
- [ ] §4 : au moins un livrable ; chaque ligne a un type, un format/dimensions, une durée/longueur (ou `—` si sans objet) et un **agent** ∈ {`video`, `marketing`}
- [ ] Les noms de fichiers attendus respectent §5 (sinon `media-lead` les fixe dans la carte fille)
- [ ] Assets cités (§7) : chaque chemin existe réellement (`entrees/`, `_commun/`, dépôt)
- [ ] Couleurs : thème nommé + rôles ; si des valeurs hex sont écrites, elles viennent de `assets/media/_commun/tokens.json` (thème et date cités)
- [ ] Police : présente dans `_commun/fonts/` **ou** police de repli nommée (fichier exact) — §5 bis
- [ ] Budget précisé (0 € par défaut) ; aucun achat implicite
- [ ] Critères d'acceptation numérotés, mesurables par outil (dimensions, poids, contraste, caractères…)
- [ ] Rien d'irréalisable avec l'outillage (§1) : pas de Manim, pas de « rasteriser le SVG » (§5 bis)

**Bloquant** (→ `kanban_block` avec la liste des manques) : champ obligatoire vide, brief contradictoire (deux valeurs incompatibles pour le même point), asset manquant, budget absent, critère non vérifiable.
**Non bloquant** : détail de nommage, de forme ou de doc → commentaire sur la carte, production lancée, doc corrigée par `media-lead`.

Contrôle automatique possible : `node assets/media/_commun/scripts/verify-brief.mjs assets/media/<projet>/briefs/<fichier>.md`.

---

## 5. Convention de nommage

**Format unique** pour tous les fichiers de `assets/media/` :

```
<projet>_<type>_<sujet>_<format>_v<NN>.<ext>
```

| Partie | Règle | Exemples |
|---|---|---|
| `projet` | slug du projet, minuscules | `todo`, `portfolio` |
| `type` | un mot parmi la liste ci-dessous | `video`, `gif`, `visuel`, `post`, `copy`, `brief`, `logo`, `capture` |
| `sujet` | 1–3 mots, tirets | `demo-finances`, `icone-pwa-192`, `partage-og` |
| `format` | voir tableau ci-dessous | `9x16`, `1x1`, `192x192`, `1200x630`, `og`, `linkedin`, `-` |
| `vNN` | version à 2 chiffres, jamais écrasée | `v01`, `v02` |

**Valeurs de `format`**

| Cas | Valeur | Exemple |
|---|---|---|
| Vidéo/image à ratio libre défini par le brief | ratio `LxH` réduit | `9x16`, `16x9`, `1x1` |
| Image à **taille fixe** (icône, favicon, vignette store) | `<L>x<H>` exact | `192x192`, `512x512`, `180x180`, `1200x630` |
| Visuel de partage réseaux (Open Graph) | `og` | `…_partage_og_v01.png` |
| Différenciation par plateforme | plateforme | `linkedin`, `x` |
| Sans objet (brief, texte, copie) | `-` | `…_brief_…_-_v01.md` |

Règles : minuscules, **sans accent, sans espace** (`-` dans une partie, `_` entre les parties), jamais « final », « new », « copie ». Une correction = nouvelle version, l'ancienne reste. Un livrable **validé** ne se renomme pas (voir « noms antérieurs » ci-dessous).

Exemples :

```
todo_video_demo-finances_9x16_v01.mp4
todo_gif_ajout-depense_1x1_v02.gif
todo_logo_icone-pwa_192x192_v01.png
todo_logo_icone-maskable_512x512_v01.png
todo_logo_icone-apple_180x180_v01.png
todo_visuel_partage_og_v01.png
todo_post_lancement_linkedin_v01.md
todo_brief_icones-pwa-partage_-_v01.md
todo_capture_ecran-budget_-_v01.png        (entrée fournie par Dev)
```

**Noms antérieurs admis** (briefs `_v01` émis avant la v2, ne pas renommer) : `todo_logo_icone-pwa-192_1x1_v01.png`, `todo_logo_icone-maskable-512_1x1_v01.png`, `todo_logo_icone-apple-180_1x1_v01.png`, `todo_visuel_partage-og_-_v01.png`. Le nom exact fait foi : c'est celui de la colonne « noms attendus » du brief, recopié tel quel.

IDs : brief `BM-AAAAMMJJ-<projet>-<nn>` ; la carte kanban parente reprend l'ID dans son titre : `[BM-20261222-todo-01] Icônes PWA & visuel de partage — Mon Budget`.

---

## 5 bis. Couleurs, polices, rasterisation (livrables image / vidéo)

**Couleurs — `tokens.json`.** Les tokens du design system n'existent qu'en TypeScript ; Média (Pillow, FFmpeg, Remotion) ne peut pas les importer. Export JSON versionné : **`assets/media/_commun/tokens.json`** (les 7 thèmes préréglés, `themes.<nom>.tokens`). Le brief cite le thème (`dark`) et les rôles (`accent`, `surface`…), pas des valeurs recopiées à la main. Si le brief écrit des hex, il indique le thème et la date de lecture. Régénération après tout changement de token (`media-lead`, lecture seule sur `packages/`) :

```
node assets/media/_commun/scripts/export-tokens.mjs
```

- **Dégradés autorisés** : entre deux tokens du même thème (ex. `accent` → `accentHover`). Les valeurs intermédiaires d'un dégradé ne sont pas une « autre teinte » : la règle est « aucune couleur hors tokens ou hors interpolation linéaire entre deux tokens du thème ». Preuve de palette : chaque pixel est un mélange d'une ou deux valeurs de tokens, écart max au modèle ≤ 1/255.
- **Capture d'écran fournie** (asset `entrees/`) : exemptée de la règle de palette ; elle doit être recadrée ou masquée (bande opaque `surface`, jamais de flou partiel sur un texte) et la preuve doit montrer qu'aucune donnée personnelle n'est lisible.
- **Contraste** : texte/motif sur fond ≥ 4,5:1 (WCAG 2.x), valeur calculée en preuve.

**Polices.** `assets/media/_commun/fonts/` ne contient aucune police ; `Inter` (tête de pile du design system) n'est ni dans le dépôt ni sur le poste (vérifié le 2026-12-22). Règle : la police vient de `_commun/fonts/` (fichier `.ttf`/`.otf` + `LICENSE`, OFL/Apache) **ou**, à défaut, le brief nomme la police de repli **par fichier**. Ne rien télécharger sans autorisation.

| Police de repli | Fichier (poste Windows) | Licence | Note |
|---|---|---|---|
| Segoe UI Regular | `C:\Windows\Fonts\segoeui.ttf` | police système Microsoft — usage local seulement | pas de redistribution → reste hors `_commun/fonts/` |
| Segoe UI Semibold | `C:\Windows\Fonts\seguisb.ttf` | idem | |
| Segoe UI Bold | `C:\Windows\Fonts\segoeuib.ttf` | idem | |
| DejaVu Sans | non présente sur ce poste | libre (Bitstream Vera) | à déposer dans `_commun/fonts/` si besoin |

Preuve attendue : chemin du fichier + taille en px. Déposer `Inter` dans `_commun/fonts/` (OFL + `LICENSE`) est souhaité (utilisateur ou Dev ; Média ne télécharge pas).

**Rasterisation SVG→PNG.** Aucun rasteriseur n'est installé (Inkscape, `rsvg-convert`, ImageMagick, `cairosvg` : absents, vérifié le 2026-12-22). Règle : le SVG master et les PNG sont produits par **un même script géométrique** (Pillow, suréchantillonnage ≥ 4×) ; preuve de concordance = rendu du SVG dans Chrome (copie d'écran) comparé au PNG + `viewBox` et couleurs identiques. Un brief qui exige « rasteriser le SVG maître » doit nommer un outil installé, sinon il est irrecevable.

---

## 5 ter. Seuils visuels chiffrés (icônes, visuels de partage)

À reprendre tels quels dans les critères d'acceptation d'un brief image :

| Critère | Seuil | Preuve |
|---|---|---|
| Lisibilité de l'icône | 1 seule forme ; trait ≥ 4 px à 48 px (≥ 42,7 px à 512 px) | planche à 48 px (et 32 px) |
| Coins arrondis (icônes `any`) | rayon ≈ 20–25 % du côté ; transparence **uniquement** hors des coins | canal alpha : coins à 0, centre à 255 |
| Maskable | motif dans le cercle de sécurité de rayon 0,8 × côté/2 (= 204,8 px pour 512) ; rayon max du motif entre 60 % et 100 % de ce rayon (123–205 px pour 512) | rayon max mesuré (px) + 0 px hors zone, + rendu masqué |
| Apple touch / maskable / `og` | fond plein opaque, 0 px transparent | alpha min = 255 |
| Visuel de partage | titre ≥ 48 px et corps ≥ 24 px sur 1200×630 ; lisible à 600 px de large ; e-mail / donnée perso illisible | aperçu réduit à 600 px + capture recadrée |
| Poids | SVG ≤ 20 Ko, icône PNG ≤ 150 Ko, visuel ≤ 400 Ko | taille du fichier |

---

## 6. Livraison (ce que media-lead écrit à la clôture)

- Chemin exact de chaque fichier livré (relatif à la racine du monorepo)
- Preuve par fichier : format, dimensions, poids (sortie `file`/Pillow), pour un texte : nombre de caractères par champ
- Critères d'acceptation : OK / écart dit explicitement
- Fichiers listés en `artifacts` de la clôture (livrables uniquement)

**Preuves** : elles vivent dans `assets/media/<projet>/preuves/` (planches 48 px, rendu masqué, aperçu 600 px, rapport de vérification `rapport-verification.txt`, scripts de génération). `livrables/` ne contient que les **fichiers finaux**. Nommage des preuves : `preuve_<sujet>_<format>_v<NN>.<ext>` (ex. `preuve_icone_48px_et_32px_x4.png`). Les pièces jointes de la carte fille restent acceptées comme copie.

Le Dev valide en commentaire ; une demande de correction → `v02` sur la même carte.

---

## 7. Scripts Média

| Script | Rôle |
|---|---|
| `assets/media/_commun/scripts/export-tokens.mjs` | régénère `_commun/tokens.json` depuis `packages/design-system` (lecture seule) |
| `assets/media/_commun/scripts/verify-brief.mjs` | contrôle la checklist §4 d'un brief (champs, tableau §4, agents, assets cités) |
