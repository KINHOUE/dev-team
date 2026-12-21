# Brief Média — format standard & circuit Dev ↔ Média

Ce document est la **référence unique** pour toute demande de l'unité Dev (ou de l'utilisateur) vers l'unité Média.

- **Unité Dev** : `default`, `architecte`, `dev-web`, `dev-mobile`, `qa`, `devops`, …
- **Unité Média** : `media-lead` (chef d'équipe) → `video`, `marketing`
- **Dossier d'échange** : `assets/media/` (voir `assets/media/README.md`)
- **Board** : toutes les cartes Média vivent sur le board **`media`**, jamais sur `default`.

---

## 1. Circuit

```
Dev (default / architecte / …)
   │ 1. remplit un brief (section 3) et le dépose dans assets/media/<projet>/briefs/
   │ 2. crée UNE carte sur le board `media`, assignee = media-lead,
   │    corps = chemin du brief (+ résumé 3 lignes)
   ▼
media-lead
   │ 3. contrôle la complétude (checklist section 4) ; si incomplet → kanban_block
   │    avec la liste des champs manquants (pas de devinette)
   │ 4. découpe en cartes filles : `video` (animé/montage) et/ou `marketing` (texte/stratégie)
   ▼
video / marketing
   │ 5. produisent dans assets/media/<projet>/livrables/ (nommage section 5)
   │ 6. testent/vérifient puis complètent leur carte avec preuves
   ▼
media-lead
   │ 7. vérifie le fichier réel (existence, durée, dimensions, format)
   │ 8. complète la carte parente : chemins exacts + preuves + artifacts
   ▼
Dev : récupère dans assets/media/<projet>/livrables/ et intègre
```

**Règles du circuit**

- Un seul point d'entrée : `media-lead`. Le Dev ne s'adresse pas directement à `video` ou `marketing`.
- Un brief = une carte parente. Les retours de correction se font en **commentaire** sur la même carte (puis nouvelle version `_v02`), pas par une nouvelle carte.
- Hors périmètre Média : développement d'app, modification de code livré → reste côté Dev. Média ne touche pas à `apps/` ni `packages/`.
- **Autorisation obligatoire** avant tout achat ou service payant (banque d'images, voix, musique, police). Le brief doit dire « budget : 0 » ou citer un plafond explicite.
- **Aucun secret** (clé, token, mot de passe, contenu `.env`) dans un brief ni dans `assets/media/`.
- Outils disponibles : FFmpeg, Node/Remotion, p5.js, Pillow. **Manim n'est pas installé** ; ne pas demander de rendu qui en dépend.

---

## 2. Quand utiliser quoi

| Besoin | Agent final | Livrable typique |
|---|---|---|
| Démo produit animée, intro/outro, motion design, GIF, vignette, montage court | `video` | `.mp4`, `.gif`, `.png` |
| Post réseaux, texte de vente, page d'accueil (copy), plan de lancement, stratégie growth | `marketing` | `.md` |
| Campagne complète (visuel + texte) | `video` + `marketing` | les deux |

---

## 3. Modèle de brief (à copier)

Copier le bloc ci-dessous dans `assets/media/<projet>/briefs/<projet>_brief_<sujet>_v01.md` et le remplir.
Les champs marqués **(obligatoire)** bloquent le démarrage s'ils sont vides.

````markdown
# Brief Média — <titre court>

- **ID** : BM-AAAAMMJJ-<projet>-<nn>            (ex. BM-20261221-todo-01)
- **Demandeur** : <profil Dev>                  (obligatoire)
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

## 5. Ton & style
Ton (sérieux, fun, premium…), thème du design system à respecter (`dark`, `ocean`, …), références.
Couleurs/polices : **uniquement via les tokens du design system** (`packages/design-system`), pas de valeurs en dur.

## 6. Contenu & messages clés
Points à faire passer, texte exact à afficher (si imposé), appel à l'action, mentions légales.

## 7. Assets fournis
Chemins relatifs dans `assets/media/<projet>/entrees/` (logo, captures, maquettes, URL de démo) **ou** `_commun/` si l'asset est partagé entre projets (rushes, logos, polices, musiques). Pour chaque fichier : droits d'usage (interne / libre / sous licence).

## 8. Contraintes
Poids max, sous-titres oui/non, audio oui/non (musique/voix = achat → autorisation), accessibilité, interdits.

## 9. Budget
0 € (par défaut) ou plafond explicite + autorisation.

## 10. Critères d'acceptation (obligatoire)
Liste vérifiable. Ex. « mp4 lisible, 1080x1920, ≤ 25 s, ≤ 15 Mo, logo visible les 2 dernières secondes ».
````

---

## 3 bis. Modèle de brief storyboard (video)

Version du média spécialisée pour lancer un storyboard, puis un rendu. À copier dans
`assets/media/<projet>/briefs/<projet>_storyboard_<sujet>_v01.md`. Les champs **(obligatoire)**
bloquent le démarrage s'ils sont vides.

````markdown
# Brief Storyboard — <titre court>

- **ID** : BS-AAAAMMJJ-<projet>-<nn>            (ex. BS-20261221-todo-01)
- **Demandeur** : <profil Dev>                  (obligatoire)
- **Date / Échéance / Priorité** : AAAA-MM-JJ / AAAA-MM-JJ | basse | normale | haute
- **Livrable** : vidéo <9x16|16x9|1x1>, <durée> s, <1080x1920|1920x1080|1080x1080>, <25|30> fps (obligatoire)

## 1. Objectif (obligatoire)
Une phrase : ce que la vidéo doit faire comprendre/faire faire.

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
Chemins (`entrees/` ou `_commun/`) + droits. Logo/police/musique utilisés doivent être listés.

## 7. Livrables & critères d'acceptation (obligatoire)
1. Storyboard (md/png) → validation du media-lead puis du demandeur **avant tout rendu**.
2. Vidéo finale : <format>, <durée>, ≤ <poids> Mo, logo visible <x> s, sous-titres oui/non.
Critères vérifiables : durée exacte ±1 s, dimensions, poids, lisibilité du texte, sons.

## 8. Contraintes
Outils : Remotion / FFmpeg uniquement (**pas de Manim**). Poids max, format d'export, interdits (marques, visages).

## 9. Budget
0 € (par défaut) ou plafond explicite + autorisation écrite.
````

**Règles** : le storyboard est livré et validé avant un rendu coûteux ; chaque scène a un timecode ; aucun asset non cité ; aucun achat implicite.


## 4. Checklist de complétude (media-lead)

Un brief est **recevable** si :

- [ ] ID, demandeur, échéance renseignés
- [ ] Objectif en une phrase, cible et langue claires
- [ ] Chaque livrable a un type, un format, une durée/longueur et un agent
- [ ] Assets cités existent réellement dans `entrees/`
- [ ] Budget précisé (0 par défaut) ; aucun achat implicite
- [ ] Critères d'acceptation vérifiables
- [ ] Rien d'irréalisable avec les outils installés (pas de Manim)

Sinon : `kanban_block` avec la liste précise des manques. Pas de démarrage sur hypothèse.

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
| `sujet` | 1–3 mots, tirets | `demo-finances`, `lancement` |
| `format` | ratio ou plateforme ; `-` si sans objet | `9x16`, `16x9`, `1x1`, `linkedin`, `x` |
| `vNN` | version à 2 chiffres, jamais écrasée | `v01`, `v02` |

Règles : minuscules, **sans accent, sans espace** (`-` dans une partie, `_` entre les parties), jamais « final », « new », « copie ». Une correction = nouvelle version, l'ancienne reste.

Exemples :

```
todo_video_demo-finances_9x16_v01.mp4
todo_gif_ajout-depense_1x1_v02.gif
todo_visuel_vignette-store_16x9_v01.png
todo_post_lancement_linkedin_v01.md
todo_capture_ecran-budget_-_v01.png      (entrée fournie par Dev)
todo_brief_demo-finances_-_v01.md
```

IDs : brief `BM-AAAAMMJJ-<projet>-<nn>` ; la carte kanban parente reprend l'ID dans son titre : `[BM-20261221-todo-01] Démo finances 9:16`.

---

## 6. Livraison (ce que media-lead écrit à la clôture)

La carte parente se termine avec :

- Chemin exact de chaque fichier (relatif à la racine du monorepo)
- Preuve par fichier : format, dimensions, durée, poids (ex. sortie `ffprobe`) ; pour un texte : nombre de mots
- Écarts éventuels par rapport aux critères d'acceptation (dits explicitement)
- Fichiers listés en `artifacts` de la clôture

Le Dev valide en commentaire ; une demande de correction → `v02` sur la même carte.
