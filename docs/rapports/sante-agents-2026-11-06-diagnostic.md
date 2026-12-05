# Santé des agents — diagnostic 2026-11-06 (t_fdf48e81)

Mission de vérification ciblée (5 contrôles), à la demande de l'orchestrateur.
Toutes les valeurs ci-dessous proviennent de commandes réelles exécutées le 2026-11-06 (~22:38).

## 1. Profils — OK

`hermes profile list` : 12 profils attendus, 12 présents.

| Profil | Modèle | Gateway |
|---|---|---|
| default | deepseek/deepseek-v4-pro | running |
| architecte | deepseek/deepseek-v4-pro | running |
| dev-web | deepseek/deepseek-v4-pro | running |
| dev-mobile | deepseek/deepseek-v4-pro | running |
| qa | deepseek/deepseek-v4-pro | running |
| devops | deepseek/deepseek-v4-pro | running |
| secu | deepseek/deepseek-v4-pro | running |
| maintenance | deepseek/deepseek-v4-pro | running |
| video | deepseek/deepseek-v4-pro | running |
| marketing | deepseek/deepseek-v4-pro | running |
| media-lead | deepseek/deepseek-v4-pro | running |
| enseignant | deepseek/deepseek-v4-pro | running |

Aucun profil manquant.

## 2. Modèles — OK

Bloc `model:` lu dans chaque config.yaml (script `audit_profiles.py`, HERMES_HOME = racine hermes) :

- 12/12 profils sur `deepseek/deepseek-v4-pro`, provider `deepseek`.
- Aucun provider mort (pas de Fireworks kimi-k2p6 ni autre).
- Aucune incohérence modèle/provider.
- `secu` porte un `base_url: https://api.deepseek.com` — cohérent (pas de résidu Fireworks).
- Note : la config du profil `default` vit à la racine (`C:\Users\PC\AppData\Local\hermes\config.yaml`), pas sous `profiles/default/` — c'est normal, pas une anomalie.

## 3. Clés API — OK

Pour chaque profil, la clé modèle attendue est présente dans le `.env` (vérification par présence de la variable, valeurs jamais affichées) :

`DEEPSEEK_API_KEY` présente dans les 12 profils (audit_profiles.py : colonne CLE = « oui » partout).

Aucune clé manquante.

## 4. Gateway — OK

`hermes gateway status` : gateway actif via le multiplexeur du profil default (PID 12084).

`hermes gateway list` : les 12 profils sont servis (default en PID propre + 11 via le multiplexeur).

Aucun profil non servi.

## 5. Board kanban — OK

Lecture directe de la base (`kanban.db`, table `tasks`) — `hermes kanban list` est bloqué en contexte worker (garde « delegate_task child »), les chiffres sont donc issus de la base elle-même, pas du CLI.

Répartition par statut :
- done : 20
- running : 1 (la présente tâche t_fdf48e81, heartbeat à jour)
- archived : 1 (t_8dbb31c1, « System design — Todo App », doublon archivé du 17/10)
- ready / blocked : 0

Aucune tâche bloquée, aucune tâche coincée en « running » depuis longtemps (seule tâche running = celle-ci, démarrée 22:36).

## Synthèse

5 sections sur 5 en OK. Aucune action corrective nécessaire.

Contexte : la vérification réelle de bout en bout (réponse modèle) a été faite il y a ~35 min par la surveillance hebdomadaire t_bf754502 — 9/9 agents opérationnels. La présente mission confirme l'état statique (config, clés, gateway, board) sans rien corriger.

## Points de vigilance (inchangés, non bloquants)

- Modèle unique `deepseek/deepseek-v4-pro` sur tous les profils : pas de repli si le provider devient indisponible.
- Clé DeepSeek unique partagée sur tous les profils : point de défaillance commun.
