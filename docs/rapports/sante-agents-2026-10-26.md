# Santé des agents — 2026-10-26

## Verdict

10/10 agents opérationnels (test réel de bout en bout). Aucune défaillance.

## Tableau des résultats

| Profil | Statut | Durée |
|---|---|---|
| architecte | OK | 33s |
| dev-web | OK | 15s |
| dev-mobile | OK | 13s |
| qa | OK | 13s |
| devops | OK | 24s |
| secu | OK | 27s |
| maintenance | OK | 21s |
| video | OK | 14s |
| marketing | OK | 11s |
| media-lead | OK | 21s |

Note : le profil `default` (orchestrateur) figure dans l'audit statique (11 profils au total) mais n'est pas un profil agent ; il n'est pas soumis au test réel.

## Audit statique

- 11 profils analysés, 0 problème détecté.
- Modèle, provider, clé API et skills présents pour chaque profil.
- Nouveau profil `media-lead` détecté depuis l'audit précédent (2026-10-25) : configuré correctement et opérationnel.

## Défaillances

- Aucune.

## Actions correctives appliquées

- Aucune.

## Points de vigilance

- **Modèle unique partagé** : les 11 profils utilisent `deepseek/deepseek-v4-pro`. Une panne ou un retrait de ce modèle mettrait toute l'équipe hors service simultanément ; aucun profil n'a de modèle de repli.
- **Clé unique** : une seule clé API `deepseek` est partagée par tous les profils. Son expiration ou sa révocation couperait l'ensemble des agents d'un coup.
- **Absence de repli** : aucun fallback provider/config n'est configuré.
