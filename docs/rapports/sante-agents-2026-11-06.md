# Santé des agents — 2026-11-06

## Audit statique

12 profils contrôlés, 0 problème.

| Profil | Modèle | Provider | Clé | Skills |
|---|---|---|---|---|
| default | deepseek/deepseek-v4-pro | deepseek | oui | 69 |
| architecte | deepseek/deepseek-v4-pro | deepseek | oui | 60 |
| dev-mobile | deepseek/deepseek-v4-pro | deepseek | oui | 59 |
| dev-web | deepseek/deepseek-v4-pro | deepseek | oui | 59 |
| devops | deepseek/deepseek-v4-pro | deepseek | oui | 63 |
| enseignant | deepseek/deepseek-v4-pro | deepseek | oui | 69 |
| maintenance | deepseek/deepseek-v4-pro | deepseek | oui | 61 |
| marketing | deepseek/deepseek-v4-pro | deepseek | oui | 59 |
| media-lead | deepseek/deepseek-v4-pro | deepseek | oui | 68 |
| qa | deepseek/deepseek-v4-pro | deepseek | oui | 63 |
| secu | deepseek/deepseek-v4-pro | deepseek | oui | 61 |
| video | deepseek/deepseek-v4-pro | deepseek | oui | 59 |

## Test de santé réel (bout en bout)

Question posée : « Combien font 17+25 ? » (réponse attendue : 42, absente de la requête).

| Profil | Statut | Durée |
|---|---|---|
| architecte | OK | 20s |
| dev-web | OK | 19s |
| dev-mobile | OK | 19s |
| qa | OK | 18s |
| devops | OK | 19s |
| secu | OK | 25s |
| maintenance | OK | 22s |
| video | OK | 33s |
| marketing | OK | 21s |

9/9 agents opérationnels, 0 erreur, 0 douteux.

## Défaillances

Aucune.

## Actions correctives appliquées

Aucune.

## Points de vigilance structurels

- Modèle unique partagé (`deepseek/deepseek-v4-pro`) sur l'ensemble des profils : pas de repli configuré en cas d'indisponibilité du provider.
- Clé API DeepSeek unique partagée sur tous les profils : un point de défaillance commun.
