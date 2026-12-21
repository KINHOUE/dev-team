# assets/media/_commun/ — bibliothèque d'assets partagée

Dossier partagé par l'unité Dev et l'unité Média pour les médias réutilisables entre projets.

## Contenu

| Dossier | Contenu | Versionné |
|---|---|---|
| `rushes/` | vidéos/audio bruts : tournages, captures longues, voix | non (poids) |
| `logos/` | logos SVG/PNG des marques ou produits | oui, avec droits |
| `fonts/` | polices | oui, uniquement si licence compatible |
| `musiques/` | musique / sons libres de droits | non (poids) |

## Nommage

Asset commun sans projet propre :

```
<type>_<sujet>_<format>_v<NN>.<ext>
```

- `type` : `logo` `font` `musique` `rush` `visuel`
- `format` : `16x9` `9x16` `1x1` `-` ou une plateforme
- version `v01`, `v02`… — jamais d'écrasement, jamais « final » / « new »

Exemples : `logo_acme_16x9_v01.svg`, `font_inter-tight_v01.ttf`, `musique_lumineuse_60s_v01.mp3`, `rush_demo-ecran_16x9_v01.mov`.

## Droits (obligatoire)

- **Logos** : uniquement fournis par l'utilisateur ou clairement sous licence libre ; sinon on demande l'autorisation écrite.
- **Polices** : uniquement OFL / Apache / je fournies avec un fichier `LICENSE` à côté, ou autorisation écrite. Une police sans licence identifiable ne va pas dans `fonts/`.
- **Musique** : libre de droits ou piste fournie avec sa source ; sinon achat = autorisation préalable.
- Aucun secret (clé, token, `.env`) dans ce dossier.
- Chaque asset externe est justifié dans le brief qui l'utilise (chemin + droits).

## Règles d'usage

- Les rushes et musiques restent sur disque : ils ne sont pas versionnés (voir `.gitignore` local).
- Logos, polices (avec licence) et visuels sont versionnés pour que les deux unités travaillent sur les mêmes fichiers.
- Ne jamais modifier un fichier déposé par l'autre unité : demander par commentaire sur la carte.
- Un rendu qui utilise une police doit pouvoir la retrouver : le brief cite le chemin exact (`_commun/fonts/…`).
- Un asset commun peut être référencé par plusieurs projets : pas de copie par projet, on cite le chemin.
