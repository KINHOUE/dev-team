# assets/media/_commun/ — bibliothèque d'assets partagée

Dossier partagé par l'unité Dev et l'unité Média pour les médias réutilisables entre projets.

## Contenu

| Élément | Contenu | Versionné |
|---|---|---|
| `tokens.json` | tokens résolus du design system (7 thèmes, `themes.<nom>.tokens`) — généré | oui |
| `scripts/` | `export-tokens.mjs` (régénère `tokens.json`), `verify-brief.mjs` (checklist §4) | oui |
| `rushes/` | vidéos/audio bruts : tournages, captures longues, voix | non (poids) |
| `logos/` | logos SVG/PNG des marques ou produits | oui, avec droits |
| `fonts/` | polices | oui, uniquement si licence compatible |
| `musiques/` | musique / sons libres de droits | non (poids) |

## Tokens (couleurs)

Les tokens du design system n'existent qu'en TypeScript (`packages/design-system`). Média (Pillow, FFmpeg, Remotion) lit **`tokens.json`**, pas le TS. Après tout changement de token :

```
node assets/media/_commun/scripts/export-tokens.mjs
```

Le script lit `packages/design-system` en lecture seule (bundling esbuild en mémoire), résout chaque thème par `resolveTheme()` et réécrit `tokens.json`. Ne pas éditer `tokens.json` à la main.

## Nommage

Asset commun sans projet propre :

```
<type>_<sujet>_<format>_v<NN>.<ext>
```

- `type` : `logo` `font` `musique` `rush` `visuel`
- `format` : `16x9` `9x16` `1x1` `1200x630` (taille fixe `<L>x<H>`) ou `-`
- version `v01`, `v02`… — jamais d'écrasement, jamais « final » / « new »

Exemples : `logo_acme_16x9_v01.svg`, `font_inter-tight_v01.ttf`, `musique_lumineuse_60s_v01.mp3`, `rush_demo-ecran_16x9_v01.mov`.

## Droits (obligatoire)

- **Logos** : uniquement fournis par l'utilisateur ou clairement sous licence libre ; sinon on demande l'autorisation écrite.
- **Polices** : uniquement OFL / Apache, fournies avec un fichier `LICENSE` à côté, ou autorisation écrite. Une police sans licence identifiable ne va pas dans `fonts/`. Les polices système (Segoe UI…) restent hors du dépôt : usage local, citées par fichier dans le brief (voir `docs/brief-media.md` §5 bis).
- **Musique** : libre de droits ou piste fournie avec sa source ; sinon achat = autorisation préalable.
- Aucun secret (clé, token, `.env`) dans ce dossier.
- Chaque asset externe est justifié dans le brief qui l'utilise (chemin + droits).

## Règles d'usage

- Les rushes et musiques restent sur disque : ils ne sont pas versionnés (voir `.gitignore` local).
- Logos, polices (avec licence) et visuels sont versionnés pour que les deux unités travaillent sur les mêmes fichiers.
- Ne jamais modifier un fichier déposé par l'autre unité : demander par commentaire sur la carte.
- Un rendu qui utilise une police doit pouvoir la retrouver : le brief cite le chemin exact (`_commun/fonts/…` ou fichier système).
- Un asset commun peut être référencé par plusieurs projets : pas de copie par projet, on cite le chemin.
- `fonts/` est vide au 2026-12-22 : `Inter` (tête de pile du design system) n'est ni dans le dépôt ni sur le poste. À déposer (OFL + `LICENSE`) par l'utilisateur ou le Dev ; Média ne télécharge pas.
