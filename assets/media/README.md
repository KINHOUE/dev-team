# assets/media/ — dossier d'échange Dev ↔ Média

Dossier partagé entre l'unité Dev et l'unité Média. Circuit complet, modèle de brief et convention : [`docs/brief-media.md`](../../docs/brief-media.md).

## Structure

```
assets/media/
├── README.md
├── _commun/                 # bibliothèque partagée entre projets
│   ├── README.md
│   ├── tokens.json          # tokens résolus du design system (7 thèmes) — généré
│   ├── scripts/             # export-tokens.mjs, verify-brief.mjs
│   ├── rushes/  logos/  fonts/  musiques/
├── _modele/                 # squelette : _modele_brief_media.md, _modele_brief_storyboard.md
└── <projet>/                 # un dossier par projet (slug minuscule : todo, portfolio…)
    ├── briefs/               # briefs remplis (Dev écrit)
    ├── entrees/              # assets fournis : logo, captures, maquettes (Dev écrit)
    ├── livrables/            # résultats finaux uniquement (Média écrit : video, marketing)
    └── preuves/              # planches 48 px, aperçu 600 px, rapport-verification.txt (Média écrit)
```

Pour un nouveau projet : créer `briefs/`, `entrees/`, `livrables/`, `preuves/` (squelette : `_modele/`), **sans** copier `_modele/` en bloc. Pour un brief : copier seulement `_modele/briefs/_modele_brief_media.md` (ou `_modele_brief_storyboard.md`) vers `<projet>/briefs/<projet>_brief_<sujet>_-_v01.md`.

## Qui écrit où

| Dossier | Dev | media-lead | video / marketing |
|---|---|---|---|
| `briefs/` | écrit | lit, peut annoter | lit |
| `entrees/` | écrit | lit | lit |
| `livrables/` | lit | vérifie | écrit |
| `preuves/` | lit | vérifie | écrit |
| `_commun/` | logos, polices, fournitures | tokens, scripts, rushes, musiques | lit |

Ne jamais modifier ou supprimer un fichier déposé par l'autre unité : demander par commentaire sur la carte.

## Nommage (obligatoire)

```
<projet>_<type>_<sujet>_<format>_v<NN>.<ext>
```

- minuscules, sans accent ni espace ; `-` dans une partie, `_` entre les parties
- `type` : `video` `gif` `visuel` `post` `copy` `brief` `logo` `capture`
- `format` : ratio (`9x16` `16x9` `1x1`), **taille fixe** (`192x192` `512x512` `180x180` `1200x630`), `og` (visuel de partage), plateforme (`linkedin`, `x`), ou `-` si sans objet
- version `v01`, `v02`… ; jamais d'écrasement, jamais « final »/« new »
- un livrable validé ne se renomme pas

Exemples : `todo_video_demo-finances_9x16_v01.mp4`, `todo_logo_icone-pwa_192x192_v01.png`, `todo_visuel_partage_og_v01.png`, `todo_brief_icones-pwa-partage_-_v01.md`.

Détail et noms antérieurs admis : `docs/brief-media.md` §5.

## Règles

- **Pas de secret** (clé, token, `.env`) ici.
- **Pas d'asset sous licence payante** sans autorisation écrite de l'utilisateur ; indiquer les droits d'usage dans le brief.
- Assets partagés entre projets : `_commun/` (rushes, logos, polices, musiques). Polices : licence OFL/Apache ou autorisation écrite, avec `LICENSE` à côté. Logos : droits fournis ou clairs. Voir `_commun/README.md`.
- **Couleurs** : lire les tokens dans `_commun/tokens.json` (`themes.<nom>.tokens`), pas de valeur recopiée à la main. Régénérer : `node assets/media/_commun/scripts/export-tokens.mjs`.
- **Contrôle d'un brief** : `node assets/media/_commun/scripts/verify-brief.mjs assets/media/<projet>/briefs/<fichier>.md`.
- Les sources de travail (projets Remotion, rushes, caches de rendu) restent dans le workspace de la carte ; seuls les **fichiers finaux** vont dans `livrables/`, les preuves dans `preuves/`.
- Poids : vidéos/audio (`.mp4 .mov .webm .wav .mp3`) sont ignorés par git (voir `.gitignore` local) — ils restent sur disque ; les textes, images, briefs et preuves sont versionnés.
