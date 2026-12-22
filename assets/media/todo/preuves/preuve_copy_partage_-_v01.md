# Preuve de vérification — livrable 7 / BM-20261222-todo-01 (`todo_copy_partage_-_v01.md`)

- Date de vérification : 2026-12-22
- Vérificateur : agent `marketing` (carte `t_8a279f99`, board `default`)
- Fichier livré : `assets/media/todo/livrables/todo_copy_partage_-_v01.md`
- Méthode : script Python 3 (`len(chaine)` sur le texte exact, séparateurs de code exclus, sans retour à la ligne final ; espaces et ponctuation comptés, tiret cadratin `—` = 1 caractère)

## [1] Présence et nom exact du fichier

```
OK  assets/media/todo/livrables/todo_copy_partage_-_v01.md
```

Nom attendu : `todo_copy_partage_-_v01.md` — identique. Aucun autre fichier livrable ajouté par marketing (7 fichiers attendus au §4 du brief + `.gitkeep`).

## [2] Comptage des caractères (espaces compris)

Sortie brute du script (limites : 60 / 155 / 200 / 200) :

```
og:title 30 / 60 OK
    Mon Budget — Finances & Tâches
og:description 123 / 155 OK
    Dépenses, budgets, prévisions et tâches : Mon Budget les réunit au même endroit. Saisie vocale incluse. Essayer sur le web.
Message 1 133 / 200 OK
    Mon Budget réunit vos dépenses, vos budgets, vos prévisions et vos tâches au même endroit. Saisie vocale incluse. Essayer sur le web.
Message 2 137 / 200 OK
    Suivez vos dépenses, préparez vos budgets, consultez vos prévisions et gardez le fil de vos tâches — dans Mon Budget. Essayer sur le web.
og:image:alt (optionnel) 108 / 125 OK
    Mon Budget — Vos dépenses, vos budgets, vos prévisions et vos tâches au même endroit. Saisie vocale incluse.
```

| Champ | Texte | Caractères | Limite | Marge | Statut |
|---|---|---:|---:|---:|---|
| `og:title` | Mon Budget — Finances & Tâches | 30 | 60 | 30 | OK |
| `og:description` | Dépenses, budgets, prévisions et tâches : Mon Budget les réunit au même endroit. Saisie vocale incluse. Essayer sur le web. | 123 | 155 | 32 | OK |
| Message 1 | Mon Budget réunit vos dépenses, vos budgets, vos prévisions et vos tâches au même endroit. Saisie vocale incluse. Essayer sur le web. | 133 | 200 | 67 | OK |
| Message 2 | Suivez vos dépenses, préparez vos budgets, consultez vos prévisions et gardez le fil de vos tâches — dans Mon Budget. Essayer sur le web. | 137 | 200 | 63 | OK |
| `og:image:alt` (optionnel) | Mon Budget — Vos dépenses, vos budgets, vos prévisions et vos tâches au même endroit. Saisie vocale incluse. | 108 | 125 | 17 | OK |

## [3] Contrôle des règles de contenu (brief §6)

```
chiffres (0-9) dans les textes ................. []            -> 0 chiffre, OK
mots interdits (gratuit, FCFA, €, $, utilisateur,
  abonné, télécharger, date, 100, garanti...) ... []            -> aucun, OK
"Mon Budget" present dans title/desc/msg1/msg2/alt  True        -> OK
"Essayer sur le web" dans og:description ........ True          -> OK
"Essayer sur le web" dans Message 1 ............. True          -> OK
"Essayer sur le web" dans Message 2 ............. True          -> OK
mentions légales ................................ aucune         -> OK
secrets / e-mail / donnée personnelle ........... aucun          -> OK
caractères non ASCII utilisés ................... â, é, ê, —    -> accents français + tiret cadratin uniquement
og:title identique au provisoire dev-web ........ True (30 car.) -> cohérence index.html, OK
```

## [4] Cohérence avec le brief et l'intégration Dev

- `og:title` reprend le nom exact du produit (« Mon Budget — Finances & Tâches ») et reste identique au texte provisoire déjà posé dans `apps/web/index.html` (aucun changement de balise requis pour `og:title` / `twitter:title`).
- `og:description` remplace le provisoire (79 car.) par une version à 123 car. incluant le CTA « Essayer sur le web ».
- `og:image:alt` fourni en option (108 car. ≤ 125) pour aligner `og:image:alt` / `twitter:image:alt` sur la nouvelle accroche ; le visuel 1200×630 n'est pas modifié.
- Aucune devise, aucun chiffre, aucune promesse : conforme au brief §6 et au critère 10 (§10).
- Le texte source de la vérification est le script `bm7_copy.py` (hors dépôt, espace de travail de la carte) ; les textes vérifiés sont ceux du livrable, repris à l'octet près dans `[2]`.

## [5] Relecture du fichier écrit (contrôle indépendant)

Le livrable a été relu depuis le disque : chaque bloc de code et chaque ligne du tableau de comptage ont été réappariés et recomptés (« table_text==bloc True », comptes 30 / 123 / 133 / 137 / 108 identiques). Verdict : OK.

```
todo_copy_partage_-_v01.md  octets=4455  sha256=b94fc55208b35b6a8695d0feff4cbc88cd42703b439292c365037c4fad627a3f
```

(L'empreinte de cette preuve n'est pas reportée ici : le fichier ne peut pas contenir sa propre empreinte.)

## [6] Récapitulatif des critères d'acceptation (volet marketing)

1. Fichier `assets/media/todo/livrables/todo_copy_partage_-_v01.md` existe, nom exact, en français ... OK (voir `[1]`)
2. `og:title` ≤ 60 (30), `og:description` ≤ 155 (123), Message 1 ≤ 200 (133), Message 2 ≤ 200 (137) ; tableau de comptage fourni ... OK (voir `[2]`)
3. CTA « Essayer sur le web » présent ; aucun chiffre ni promesse interdite ... OK (voir `[3]`)
4. Preuve déposée dans `assets/media/todo/preuves/` ... ce fichier
