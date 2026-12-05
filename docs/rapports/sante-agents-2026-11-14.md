# Santé des agents — 2026-11-14

## Audit statique (`scripts/audit_profiles.py`)

12 profils audités, 0 problème.

| Profil | Modèle | Provider | Clé | Skills |
|---|---|---|---|---|
| default | deepseek/deepseek-v4-pro | deepseek | oui | 69 |
| architecte | deepseek/deepseek-v4-pro | deepseek | oui | 60 |
| dev-mobile | deepseek/deepseek-v4-pro | deepseek | oui | 59 |
| dev-web | deepseek/deepseek-v4-pro | deepseek | oui | 59 |
| devops | deepseek/deepseek-v4-pro | deepseek | oui | 63 |
| enseignant | deepseek/deepseek-v4-pro | deepseek | oui | 70 |
| maintenance | deepseek/deepseek-v4-pro | deepseek | oui | 62 |
| marketing | deepseek/deepseek-v4-pro | deepseek | oui | 59 |
| media-lead | deepseek/deepseek-v4-pro | deepseek | oui | 68 |
| qa | deepseek/deepseek-v4-pro | deepseek | oui | 63 |
| secu | deepseek/deepseek-v4-pro | deepseek | oui | 61 |
| video | deepseek/deepseek-v4-pro | deepseek | oui | 59 |

Aucune incohérence modèle/provider, aucune clé manquante, aucune `base_url` résiduelle pointant sur Fireworks.

## Test de santé réel (`scripts/health_check.sh`)

9 profils agents testés de bout en bout (question « 17+25 » → réponse attendue 42, absente de la requête).

| Profil | Statut | Durée |
|---|---|---|
| architecte | OK | 22s |
| dev-web | OK | 23s |
| dev-mobile | OK | 16s |
| qa | OK | 22s |
| devops | OK | 18s |
| secu | OK | 24s |
| maintenance | OK | 18s |
| video | OK | 30s |
| marketing | OK | 30s |

Résultat : 9 OK, 0 ERREUR, 0 DOUTEUX.

## Défaillances

Aucune.

## Actions correctives appliquées

Aucune nécessaire.

## Points de vigilance structurels

- Modèle unique partagé (`deepseek/deepseek-v4-pro`) sur l'ensemble des profils : pas de repli en cas d'indisponibilité du provider.
- Clé API unique (`DEEPSEEK_API_KEY`) : un seul point de défaillance pour toute l'équipe.
