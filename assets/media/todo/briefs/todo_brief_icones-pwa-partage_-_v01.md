# Brief Média — Icônes PWA et visuel de partage (Mon Budget)

- **ID** : BM-20261222-todo-01
- **Demandeur** : dev-web
- **Origine (carte Dev)** : t_60d7b5fd (board `default`) — test du canal Dev ↔ Média
- **Date de demande** : 2026-12-22
- **Échéance** : sans urgence
- **Priorité** : normale

## 1. Contexte (obligatoire)
Application web « Mon Budget — Finances & Tâches » (ex-Todo App v2, slug projet `todo`), PWA installable déployée sur Vercel, deux modules : Finances (dépenses, budgets, prévisions, graphiques) et Tâches. Les icônes actuelles sont provisoires : generateur Pillow `apps/web/scripts/generate-icons.py` (trois barres blanches sur dégradé indigo), identique pour tous les modules. `apps/web/index.html` n'a aucune balise `og:` : un lien partagé s'affiche sans visuel ni titre dédié. Ce brief demande une vraie identité d'icône et un visuel de partage utilisables par la PWA et les réseaux.

## 2. Objectif (obligatoire)
Rendre l'app reconnaissable et partageable : une icône lisible à 48 px qui évoque « finances + tâches », déclinée pour l'installation PWA, et un visuel de partage (og:image) qui donne envie d'ouvrir le lien.

## 3. Cible (obligatoire)
Utilisateurs finaux francophones qui installent la PWA (Android/Chrome, iOS/Safari, Windows/Edge) et personnes qui reçoivent le lien sur WhatsApp, LinkedIn ou X. Langue : français. Support : icône d'application, onglet/écran d'accueil, aperçu de lien (1200×630).

## 4. Livrables attendus (obligatoire) — un tableau, une ligne par fichier
| # | Type | Format / dimensions | Durée / longueur | Agent |
|---|---|---|---|---|
| 1 | logo icône — master vectoriel | SVG, `viewBox="0 0 512 512"`, formes vectorielles uniquement (aucun `<text>`, aucune image incorporée) | — | video |
| 2 | icône PWA « any » 192 | PNG RGBA 192×192, coins arrondis (transparence hors coins) | — | video |
| 3 | icône PWA « any » 512 | PNG RGBA 512×512, coins arrondis (transparence hors coins) | — | video |
| 4 | icône PWA « maskable » | PNG RGBA 512×512, fond plein opaque, motif dans la zone de sécurité (cercle central de 80 % du côté) | — | video |
| 5 | icône Apple touch | PNG 180×180, fond plein opaque, pas de transparence | — | video |
| 6 | visuel de partage (og:image) | PNG 1200×630 (ratio 1,91:1) | — | video |
| 7 | texte de partage | Markdown : `og:title` (≤ 60 car.), `og:description` (≤ 155 car.) + 2 messages courts (≤ 200 car. chacun) | ≤ 200 car./message | marketing |

Noms de fichiers attendus (convention §5 ; le format `-_` est utilisé quand aucun ratio documenté ne s'applique) :
`todo_logo_icone-master_-_v01.svg`, `todo_logo_icone-pwa-192_1x1_v01.png`, `todo_logo_icone-pwa-512_1x1_v01.png`, `todo_logo_icone-maskable-512_1x1_v01.png`, `todo_logo_icone-apple-180_1x1_v01.png`, `todo_visuel_partage-og_-_v01.png`, `todo_copy_partage_-_v01.md` — tous dans `assets/media/todo/livrables/`.

## 5. Ton & style
- Sobre, premium, minimaliste ; lisible et distinct à 48 px comme à 512 px.
- Thème de référence : `dark` du design system (accent indigo), **pas de couleur en dur**.
- Valeurs résolues du thème `dark` (extraites de `packages/design-system` via `resolveTheme('dark')`, seules couleurs autorisées) :

| Rôle | Valeur |
|---|---|
| `background` | `#09090b` |
| `surface` | `#18181b` |
| `surfaceRaised` | `#1f1f23` |
| `text` | `#f4f4f5` |
| `textMuted` | `#a1a1aa` |
| `border` | `#27272a` |
| `borderStrong` | `#71717a` |
| `accent` | `#4f46e5` |
| `accentHover` | `#4338ca` |
| `accentMuted` | `#a5b4fc` |
| `accentSoft` | `#1e1b4b` |
| `accentContrast` | `#ffffff` |
| `success` | `#22c55e` |
| `successSoft` | `#052e16` |
| `warning` | `#f59e0b` |
| `warningSoft` | `#451a03` |
| `danger` | `#ef4444` |
| `dangerSoft` | `#450a0a` |
| `info` | `#3b82f6` |
| `infoSoft` | `#172554` |

- **Décision Dev (à appliquer)** : l'accent de référence pour l'icône et le visuel est `accent` = `#4f46e5` (et `accentHover` = `#4338ca` pour un dégradé éventuel, motif en `accentContrast` = `#ffffff`). Le `theme_color` du manifest (`#6366f1` dans `apps/web/vite.config.ts`) et le script `generate-icons.py` sont décalés : ils seront alignés côté Dev sur le token, ne pas les copier.
- Références visuelles : la capture actuelle de l'app (voir §7), icônes d'app très lisibles type applications de budgeting (symbole unique, pas de détail fin).

## 6. Contenu & messages clés
- **Icône** : symbole unique évoquant les deux modules (finances + tâches), sans texte. L'icône actuelle (graphique à barres générique) est à remplacer. Si un seul symbole ne porte pas les deux idées, priorité à la lisibilité à 48 px. Le motif doit rester dans la zone de sécurité pour la version maskable.
- **Visuel de partage** : nom exact « Mon Budget », accroche « Vos dépenses, vos budgets, vos tâches — au même endroit. », mention optionnelle « Saisie vocale incluse ». Peut s'appuyer sur la capture fournie (recadrée, sans donnée personnelle). Texte lisible même en aperçu réduit (≈ 600 px de large).
- **Texte de partage (marketing)** : `og:title` ≤ 60 caractères, `og:description` ≤ 155 caractères, puis 2 messages prêts à publier (≤ 200 caractères chacun), en français, sans chiffre ni promesse non livrée (pas de « gratuit », pas de date, pas de nombre d'utilisateurs). CTA : « Essayer sur le web ».
- **Mentions légales** : aucune. Devise affichée dans la capture (FCFA) : c'est une devise parmi 9, ne pas en faire un argument.

## 7. Assets fournis
| Chemin | Rôle | Droits |
|---|---|---|
| `assets/media/todo/entrees/todo_logo_icone-actuelle_1x1_v01.png` | icône actuelle provisoire (512×512, générée par `apps/web/scripts/generate-icons.py`) — point de départ ou repoussoir | interne, libre de réutilisation et de modification |
| `assets/media/todo/entrees/todo_capture_ecran-finances_-_v01.png` | capture de l'app en production, thème `dark`, module Finances, octobre 2026 (1252×563) | interne ; compte de test `prod-test-23551@example.com` visible → à masquer/recadrer |
| `packages/design-system/src/theme/presets.ts`, `.../theme/build.ts`, `.../tokens/colors.ts` | source des valeurs de couleurs (§5) | interne |
| URL de démo : https://web-blond-zeta-0qhsvs6qxj.vercel.app | pour vérifier l'app (compte gratuit) | interne |

Aucune police dans `assets/media/_commun/fonts/` (dossier vide) : voir §8.

## 8. Contraintes
- Outils : Pillow, Node/Remotion, FFmpeg, p5.js. **Pas de Manim.** SVG produit par script ou à la main, sans outil payant.
- Polices : `Inter` (tête de pile du design system) n'est ni dans le repo ni sur le poste (vérifié). Pour le texte du visuel : utiliser une police disponible localement (ex. Segoe UI, DejaVu Sans) et l'indiquer dans la preuve ; ne rien télécharger.
- Poids : chaque icône PNG ≤ 150 Ko, SVG ≤ 20 Ko, visuel de partage ≤ 400 Ko.
- Aucun visage ni personne réelle ; aucun clipart, emoji ou dégradé multicolore ; pas de texte dans l'icône.
- Aucune donnée personnelle réelle : masquer l'adresse e-mail de la capture (`prod-test-23551@example.com`) sur le visuel de partage.
- Accessibilité : contraste motif/fond ≥ 4,5:1 ; icône lisible en 48 px.
- Audio / sous-titres : sans objet (pas de vidéo demandée).
- Aucun secret, clé ou contenu `.env` dans les fichiers ou les commentaires.

## 9. Budget
0 € — aucun achat, aucune banque d'images, aucune police sous licence payante.

## 10. Critères d'acceptation (obligatoire)
1. Les 7 fichiers listés au §4 existent dans `assets/media/todo/livrables/` avec les noms exacts.
2. Dimensions exactes vérifiées par outil (`file`, Pillow ou `identify`) : 192×192, 512×512, 512×512, 180×180, 1200×630 ; SVG : `viewBox="0 0 512 512"`.
3. Icônes « any » (192, 512) : coins arrondis et pixels transparents hors des coins (canal alpha) ; maskable et Apple touch : aucun pixel transparent (fond plein opaque).
4. Icône maskable : le motif tient dans le cercle central de 80 % du côté — preuve par un rendu masqué (cercle) ou un commentaire explicite.
5. Lisibilité : rendu à 48 px fourni en preuve (image d'aperçu ou capture en commentaire de la carte) ; icône reconnaissable.
6. SVG : aucun `<text>`, aucune image incorporée (`<image>`), aucune police référencée.
7. Poids : icônes PNG ≤ 150 Ko chacune, SVG ≤ 20 Ko, visuel ≤ 400 Ko (poids affiché en preuve).
8. Visuel de partage : « Mon Budget » lisible, capture de l'app présente, adresse e-mail masquée ou recadrée, contraste texte/fond ≥ 4,5:1.
9. Couleurs : uniquement les tokens du thème `dark` (§5) ; accent `#4f46e5` (ou `#4338ca` en dégradé), motif `#ffffff`/`#f4f4f5`. Aucune autre teinte.
10. Texte marketing : `og:title` ≤ 60 caractères, `og:description` ≤ 155 caractères, 2 messages ≤ 200 caractères, en français ; comptage des caractères fourni en preuve.
11. Preuves par fichier dans la clôture de la carte : format, dimensions, poids (sortie `file`/Pillow), nombre de caractères pour le markdown.
12. Budget respecté : 0 €, aucun téléchargement payant.
