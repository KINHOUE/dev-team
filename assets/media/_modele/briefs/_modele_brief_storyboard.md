# Brief Storyboard — <titre court>

- **ID** : BS-AAAAMMJJ-<projet>-<nn>            (ex. BS-20261221-todo-01)
- **Demandeur** : <profil Dev>                  (obligatoire)
- **Projet** : <slug>                            (obligatoire — dossier `assets/media/<slug>/`)
- **Origine (carte Dev)** : t_xxxxxxxx | demande utilisateur  (obligatoire)
- **Date / Échéance / Priorité** : AAAA-MM-JJ / AAAA-MM-JJ | basse | normale | haute
- **Livrable** : vidéo <9x16|16x9|1x1>, <durée> s, <1080x1920|1920x1080|1080x1080>, <25|30> fps (obligatoire)

## 1. Objectif (obligatoire)
Une phrase : ce que la vidéo doit faire comprendre / faire faire.

## 2. Cible & support
Qui regarde, où (réseau, site, store, présentation), langue, sous-titres oui/non.

## 3. Ton, style & références
Ton (sérieux, fun, premium…), palette via les tokens du design system, références visuelles (URLs).

## 4. Audio
Musique : 0 (par défaut) ou plafond € + autorisation. Voix off : non / oui (profil, langue).
Son d'ambiance : oui/non.

## 5. Scènes (obligatoire) — une ligne par plan
| # | Timecode | Plan / visuel | Texte à l'écran | Voix / son | Transition |
|---|---|---|---|---|---|
| 1 | 00:00–00:03 | … | … | … | coupe |
| 2 | 00:03–00:08 | … | … | … | fondu |

Durée totale = somme des scènes. Pas de plan sans durée.

## 6. Assets
Chemins (`entrees/` ou `_commun/`) + droits. Logo / police / musique utilisés doivent être listés.

## 7. Livrables & critères d'acceptation (obligatoire)
1. Storyboard (md/png) → validation media-lead puis demandeur **avant tout rendu**.
2. Vidéo finale : <format>, <durée>, ≤ <poids> Mo, logo visible <x> s, sous-titres oui/non.
Critères vérifiables : durée ±1 s, dimensions, poids, lisibilité du texte, sons.

## 8. Contraintes
Outils : Remotion / FFmpeg uniquement (**pas de Manim**). Poids max, format d'export, interdits (marques, visages).

## 9. Budget
0 € (par défaut) ou plafond explicite + autorisation écrite.

---

*Règles : storyboard validé avant rendu coûteux · chaque scène a un timecode · aucun asset non cité · aucun achat implicite.*
