# Texte de partage — Mon Budget (livrable 7)

- **Brief** : BM-20261222-todo-01 — icônes PWA et visuel de partage
- **Livrable** : 7 — texte de partage (marketing)
- **Produit** : Mon Budget — Finances & Tâches (PWA : dépenses, budgets, prévisions, tâches ; saisie vocale)
- **Date** : 2026-12-22
- **Version** : v01 — texte final, prêt à intégrer (remplace les textes provisoires de `apps/web/index.html`)
- **Langue** : français

## 1. Métadonnées de partage

### `og:title` — 30 / 60 caractères

```text
Mon Budget — Finances & Tâches
```

### `og:description` — 123 / 155 caractères

```text
Dépenses, budgets, prévisions et tâches : Mon Budget les réunit au même endroit. Saisie vocale incluse. Essayer sur le web.
```

### `og:image:alt` (optionnel, pour cohérence avec le visuel og) — 108 / 125 caractères

```text
Mon Budget — Vos dépenses, vos budgets, vos prévisions et vos tâches au même endroit. Saisie vocale incluse.
```

## 2. Messages prêts à publier (post réseaux)

### Message 1 — 133 / 200 caractères

```text
Mon Budget réunit vos dépenses, vos budgets, vos prévisions et vos tâches au même endroit. Saisie vocale incluse. Essayer sur le web.
```

### Message 2 — 137 / 200 caractères

```text
Suivez vos dépenses, préparez vos budgets, consultez vos prévisions et gardez le fil de vos tâches — dans Mon Budget. Essayer sur le web.
```

## 3. Comptage des caractères (espaces et ponctuation compris)

| Champ | Texte | Caractères | Limite | Statut |
|---|---|---:|---:|---|
| `og:title` | Mon Budget — Finances & Tâches | 30 | 60 | OK |
| `og:description` | Dépenses, budgets, prévisions et tâches : Mon Budget les réunit au même endroit. Saisie vocale incluse. Essayer sur le web. | 123 | 155 | OK |
| Message 1 | Mon Budget réunit vos dépenses, vos budgets, vos prévisions et vos tâches au même endroit. Saisie vocale incluse. Essayer sur le web. | 133 | 200 | OK |
| Message 2 | Suivez vos dépenses, préparez vos budgets, consultez vos prévisions et gardez le fil de vos tâches — dans Mon Budget. Essayer sur le web. | 137 | 200 | OK |
| `og:image:alt` (optionnel) | Mon Budget — Vos dépenses, vos budgets, vos prévisions et vos tâches au même endroit. Saisie vocale incluse. | 108 | 125 | OK |

Méthode : `len(chaine)` en Python 3 (UTF-8), texte entre les délimiteurs de code, sans retour à la ligne final ; tiret cadratin `—` et espaces comptés pour 1 caractère chacun. Détail et sortie brute de la vérification : `assets/media/todo/preuves/preuve_copy_partage_-_v01.md`.

## 4. Conformité aux règles de contenu (brief §6)

| Règle | État | Vérification |
|---|---|---|
| Français, ton sobre / premium | OK | Phrases courtes, verbes factuels, aucun superlatif ni point d'exclamation |
| Nom exact « Mon Budget » | OK | Présent dans `og:title`, `og:description`, Message 1, Message 2 et `og:image:alt` |
| Aucun chiffre | OK | 0 chiffre (0–9) dans les cinq textes ; aucun prix, aucun montant |
| Aucune promesse non livrée | OK | Pas de « gratuit », pas de date, pas de nombre d'utilisateurs, pas de classement, pas de « garanti » |
| Aucune devise | OK | Ni FCFA ni aucune devise citée (FCFA = 1 devise parmi 9, pas un argument) |
| CTA « Essayer sur le web » | OK | Présent dans `og:description`, Message 1 et Message 2 (orthographe exacte) |
| Mentions légales | OK | Aucune |
| Secrets / données personnelles | OK | Aucun secret, aucune adresse e-mail, aucun nom, aucune donnée de compte |
| Périmètre fonctionnel | OK | Dépenses, budgets, prévisions, tâches, saisie vocale : uniquement des fonctions du brief §1/§6 |

## 5. Intégration côté Dev (`apps/web`)

| Emplacement | Source | Limite |
|---|---|---|
| `og:title`, `twitter:title` | `og:title` ci-dessus (échapper `&` en `&amp;` dans l'attribut HTML) | 60 car. |
| `og:description`, `twitter:description` | `og:description` ci-dessus | 155 car. |
| `og:image:alt`, `twitter:image:alt` | `og:image:alt` ci-dessus (optionnel) | 125 car. |
| `meta name="description"`, `description` du manifest (`vite.config.ts`) | `og:description` ci-dessus | 155 car. |

Le visuel (`public/og-image.png`, 1200×630) ne change pas. Rebuild après remplacement des balises.

## 6. Variantes

Aucune : deux messages fournis (Message 1 orienté produit et fonctions, Message 2 orienté usage et bénéfice), pas de déclinaison supplémentaire demandée.
