# assets/media/ — dossier d'échange Dev ↔ Média

Dossier partagé entre l'unité Dev et l'unité Média. Circuit complet et modèle de brief : [`docs/brief-media.md`](../../docs/brief-media.md).

## Structure

```
assets/media/
├── README.md
├── _commun/                 # bibliothèque partagée entre projets (rushes, logos, polices, musiques)
│   ├── README.md
│   ├── rushes/  logos/  fonts/  musiques/
└── <projet>/                 # un dossier par projet (slug minuscule : todo, portfolio…)
    ├── briefs/               # briefs remplis (Dev écrit)
    ├── entrees/              # assets fournis : logo, captures, maquettes (Dev écrit)
    └── livrables/            # résultats finaux (Média écrit : video, marketing)
```

`_modele/` est un squelette vide : pour un nouveau projet, copier `_modele/` en `<projet>/`.

## Qui écrit où

| Dossier | Dev | media-lead | video / marketing |
|---|---|---|---|
| `briefs/` | écrit | lit, peut annoter | lit |
| `entrees/` | écrit | lit | lit |
| `livrables/` | lit | vérifie | écrit |
| `_commun/` | logos, polices, fournitures | rushes, musiques | lit |

Ne jamais modifier ou supprimer un fichier déposé par l'autre unité : demander par commentaire sur la carte.

## Nommage (obligatoire)

```
<projet>_<type>_<sujet>_<format>_v<NN>.<ext>
```

- minuscules, sans accent ni espace ; `-` dans une partie, `_` entre les parties
- `type` : `video` `gif` `visuel` `post` `copy` `brief` `logo` `capture`
- `format` : `9x16` `16x9` `1x1` `linkedin` `x` … ou `-` si sans objet
- version `v01`, `v02`… ; jamais d'écrasement, jamais « final »/« new »

Exemple : `todo_video_demo-finances_9x16_v01.mp4`

## Règles

- **Pas de secret** (clé, token, `.env`) ici.
- **Pas d'asset sous licence payante** sans autorisation écrite de l'utilisateur ; indiquer les droits d'usage dans le brief.
- Assets partagés entre projets : `_commun/` (rushes, logos, polices, musiques). Polices : licence OFL/Apache ou autorisation écrite, avec `LICENSE` à côté. Logos : droits fournis ou clairs. Voir `_commun/README.md`.
- Les sources de travail (projets Remotion, rushes, caches de rendu) restent dans le workspace de la carte ; seuls les **fichiers finaux** vont dans `livrables/`.
- Poids : vidéos/audio (`.mp4 .mov .webm .wav .mp3`) sont ignorés par git (voir `.gitignore` local) — ils restent sur disque ; les textes, images et briefs sont versionnés.
