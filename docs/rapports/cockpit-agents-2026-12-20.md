# État cockpit des agents — 2026-12-20 13:50

Vérification du statut cockpit (repos / travail / bloqué) + détection des stale_lock.

## Cockpit

| Agent | Statut | Détail |
|---|---|---|
| maintenance | **travail** | tâche t_6faad074 en cours (ce contrôle) |
| secu | **en attente (ready)** | t_00e76f1c « Vérifier la sécurité globale du projet » prête, non dispatchée |
| default | repos | — |
| architecte | repos | — |
| dev-mobile | repos | — |
| dev-web | repos | — |
| devops | repos | — |
| enseignant | repos | — |
| marketing | repos | — |
| media-lead | repos | — |
| qa | repos | — |
| video | repos | — |

## Verdict

- **12 profils, 12 gateways running** (`hermes profile list`).
- **10 agents au repos**, **1 en travail** (maintenance), **1 prêt** (secu, tâche en attente de dispatch), **0 bloqué**.
- **Aucun stale_lock actif** : le seul verrou présent (`KINHOUE:8092`) est celui de la tâche maintenance en cours, avec heartbeat frais (53 s).
- **Aucune tâche bloquée** : statuts présents = archived (32), done (32), ready (1), running (1).
- Le statut « bloqué » de maintenance signalé plus tôt (quota journalier Nous Portal, reset 20:16) est **obsolète** : maintenance est bien **en travail**.
