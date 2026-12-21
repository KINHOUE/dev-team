# Santé des agents — 2026-12-20

Contrôle demandé par `default` (tâche `t_baa46711`) : état de chaque agent (repos / travail / bloqué), stale locks, workers perdus.
Exécuté le 2026-12-20 vers 01:52–02:00 (heure locale).

## 1. Test réel de bout en bout (obligatoire)

Question envoyée à chaque profil : « Combien font 17+25 ? » → réponse attendue `42` (absente de la requête).

| Profil | Statut | Durée |
|---|---|---|
| default | OK (42) | 26s |
| architecte | OK (42) | 23s |
| dev-web | OK (42) | 17s |
| dev-mobile | OK (42) | 17s |
| qa | OK (42) | 15s |
| devops | OK (42) | 30s |
| secu | OK (42) | 18s |
| maintenance | OK (42) | 20s |
| video | OK (42) — vérifié manuellement | 22s / 9s |
| marketing | OK (42) | 32s |
| media-lead | OK (42) | 23s |
| enseignant | OK (42) | 26s |

**12/12 profils opérationnels.** `video` avait été classé `ERREUR` par le script : faux positif, l'ID de session (hash hexa) contenait `403`. Re-test manuel : `42`, exit 0, 9 s.

## 2. Audit statique

12 profils, **0 problème**. Tous sur provider `nous` (authentifié via `auth.json` OAuth), skills métier présentes (60 à 73 par profil).
Gateways : 12/12 `running` (`hermes profile list`).

## 3. État du board (kanban, board `default`)

| État | Agents |
|---|---|
| Au repos (aucune tâche ouverte) | architecte, dev-web, dev-mobile, devops, secu, video, marketing, media-lead, enseignant, default |
| En travail | maintenance (cette tâche, run 70) |
| Bloqué | aucun |

- 63 tâches au total : 31 `done`, 31 `archived`, 1 `running` (la présente).
- 0 tâche `ready`/`todo` en attente de dispatch, 0 tâche `blocked`.

## 4. Stale locks / workers perdus

- **Aucun stale_lock actif** : un seul claim lock vivant, `KINHOUE:22568` (ma tâche), heartbeat < 5 s, expiration à +15 min.
- **Incident du jour (résolu)** : 2 stale locks `KINHOUE:13632` détectés (tâches `t_36da3b34` à 23:55, `t_81367e6e` à 00:38), tous deux repris par reclaim puis archivés.
- **3 workers perdus** (`worker_lost`, `reason=EOFError`) : runs 44, 64, 65 — tâches `t_81367e6e`, `t_f38625f8`, `t_c859c48e`. Cause : perte du worker managé pendant la fenêtre de redémarrage du host (le claim lock est passé de `KINHOUE:13632` à `KINHOUE:22568`).
- Depuis le redémarrage, **3 runs consécutifs terminés proprement** (runs 67, 68 qa ; 69 maintenance), plus le run courant : plus aucune perte de worker.

## 5. Points de vigilance

1. **Quota journalier** : le profil `video` a affiché « 90 % de la limite journalière utilisée · réinitialisation 20:16 ». Risque de refus de service en fin de journée pour les profils partageant le même compte `nous`.
2. **Instabilité du worker managé** : 15 reclaims `maintenance` + 4 `qa` en 3 h autour de l'incident EOFError. Corrélé au redémarrage du host, pas à une erreur de profil.
3. **Historique 401 DeepSeek** (`t_5c77420f`, `t_d9bb46a2`, archivées) : clé `DEEPSEEK_API_KEY` invalide dans `.env`, sans impact aujourd'hui car les profils deepseek passent par le provider `nous`.
4. **Modèle unique partagé** : 12 profils sur 6 modèles mais un seul provider (`nous`) et aucune voie de repli.

## 6. Actions correctives appliquées

- `audit_profiles.py` : la présence de clé est désormais validée aussi via `auth.json` (OAuth / agent_key). Avant : 12 faux positifs « clé NOUS_API_KEY absente », alors que `nous` ne s'authentifie pas par `.env`.
- `health_check.sh` : les hashes d'ID de session sont retirés avant l'application des motifs d'erreur (`403`/`404` dans un hash provoquait un statut `ERREUR` erroné).
- Aucune correction de configuration nécessaire : aucune défaillance réelle détectée.

## Conclusion

12/12 agents opérationnels (test réel), aucune tâche bloquée, aucun stale_lock actif ; seul reste ouvert le risque de quota `nous` à 90 %.
