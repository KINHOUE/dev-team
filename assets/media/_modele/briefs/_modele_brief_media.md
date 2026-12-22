# Brief Média — <titre court>

- **ID** : BM-AAAAMMJJ-<projet>-<nn>            (ex. BM-20261222-todo-01)
- **Demandeur** : <profil Dev | utilisateur>    (obligatoire)
- **Projet** : <slug>                            (obligatoire — dossier `assets/media/<slug>/`)
- **Origine (carte Dev)** : t_xxxxxxxx \| demande utilisateur  (obligatoire)
- **Date de demande** : AAAA-MM-JJ
- **Échéance** : AAAA-MM-JJ ou « sans urgence »  (obligatoire)
- **Priorité** : basse | normale | haute

## 1. Contexte (obligatoire)
Projet, produit, ce qui existe déjà, pourquoi ce contenu. 3–6 lignes max.

## 2. Objectif (obligatoire)
Une phrase : ce que le spectateur/lecteur doit comprendre, ressentir ou faire.

## 3. Cible (obligatoire)
Qui regarde/lit ; où (réseau, site, store, présentation) ; langue.

## 4. Livrables attendus (obligatoire) — un tableau, une ligne par fichier
| # | Type | Format / dimensions | Durée / longueur | Agent |
|---|---|---|---|---|
| 1 | vidéo démo | mp4 H.264, 1080x1920 (9:16) | 20 s | video |
| 2 | post LinkedIn | md | ~120 mots | marketing |

`Durée / longueur` : mettre `—` pour une image. `Agent` : `video` ou `marketing` (base du découpage en cartes filles).

Noms de fichiers attendus (convention §5) : `…` (recopier les noms exacts, un par livrable).

## 5. Ton & style
Ton (sérieux, fun, premium…), thème du design system (`dark`, `ocean`, …), références visuelles.
- Couleurs : thème `<nom>` ; rôles utilisés : `accent`, `accentHover`, `surface`, `text`… ; valeurs lues dans `assets/media/_commun/tokens.json` (thème + date de lecture). Pas de valeur en dur hors tokens.
- Dégradés : autorisés uniquement entre deux tokens du même thème.
- Police : `_commun/fonts/<fichier>` ou police de repli nommée par fichier (ex. `C:\Windows\Fonts\seguisb.ttf`) — voir `docs/brief-media.md` §5 bis.

## 6. Contenu & messages clés
Points à faire passer, texte exact à afficher (si imposé), appel à l'action, mentions légales.

## 7. Assets fournis
Chemins relatifs dans `assets/media/<projet>/entrees/` (logo, captures, maquettes, URL de démo) **ou** `_commun/` si l'asset est partagé entre projets (rushes, logos, polices, musiques). Pour chaque fichier : rôle + droits d'usage (interne / libre / sous licence). Ne citer que des fichiers qui existent.

## 8. Contraintes
Outils autorisés, poids max, sous-titres oui/non, audio oui/non (musique/voix = achat → autorisation), accessibilité (contraste, lisibilité 48 px), interdits (texte dans l'icône, données personnelles, clipart).
Pas de Manim. Pas de rasterisation SVG (aucun outil installé) : SVG et PNG produits par un même script géométrique.

## 9. Budget
0 € (par défaut) ou plafond explicite + autorisation.

## 10. Critères d'acceptation (obligatoire)
Liste numérotée, vérifiable par outil. Ex. « mp4 lisible, 1080x1920, ≤ 25 s, ≤ 15 Mo, logo visible les 2 dernières secondes ». Pour une image, reprendre les seuils de `docs/brief-media.md` §5 ter (dimensions, alpha, contraste ≥ 4,5:1, poids, rayon maskable).
