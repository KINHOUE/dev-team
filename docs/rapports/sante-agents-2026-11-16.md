# Santé des agents — 2026-11-16

## Audit statique (`scripts/audit_profiles.py`)

12 profils audités, 0 problème.

| Profil | Modèle | Provider | Clé | Skills |
|---|---|---|---|---|
| default | deepseek/deepseek-v4-pro | deepseek | oui | 70 |
| architecte | deepseek/deepseek-v4-pro | deepseek | oui | 61 |
| dev-mobile | deepseek/deepseek-v4-pro | deepseek | oui | 60 |
| dev-web | deepseek/deepseek-v4-pro | deepseek | oui | 60 |
| devops | deepseek/deepseek-v4-pro | deepseek | oui | 64 |
| enseignant | deepseek/deepseek-v4-pro | deepseek | oui | 71 |
| maintenance | deepseek/deepseek-v4-pro | deepseek | oui | 63 |
| marketing | deepseek/deepseek-v4-pro | deepseek | oui | 60 |
| media-lead | deepseek/deepseek-v4-pro | deepseek | oui | 69 |
| qa | deepseek/deepseek-v4-pro | deepseek | oui | 64 |
| secu | deepseek/deepseek-v4-pro | deepseek | oui | 62 |
| video | deepseek/deepseek-v4-pro | deepseek | oui | 60 |

Aucune incohérence modèle/provider, aucune clé manquante, aucune `base_url` résiduelle pointant sur Fireworks.

## Test de santé réel (`scripts/health_check.sh`)

9 profils agents testés de bout en bout (question « 17+25 » → réponse attendue 42, absente de la requête).

| Profil | Statut | Durée |
|---|---|---|
| architecte | OK | 21s |
| dev-web | OK | 15s |
| dev-mobile | OK | 20s |
| qa | OK | 15s |
| devops | OK | 19s |
| secu | OK | 25s |
| maintenance | OK | 20s |
| video | OK | 24s |
| marketing | OK | 17s |

Résultat : 9 OK, 0 ERREUR, 0 DOUTEUX.

## Défaillances

Aucune.

## Actions correctives appliquées

Aucune nécessaire.

## Points de vigilance structurels

- Modèle unique partagé (`deepseek/deepseek-v4-pro`) sur l'ensemble des profils : pas de repli en cas d'indisponibilité du provider.
- Clé API unique (`DEEPSEEK_API_KEY`) : un seul point de défaillance pour toute l'équipe.
