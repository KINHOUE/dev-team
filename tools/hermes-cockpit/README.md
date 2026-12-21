# Cockpit Hermes

Tableau de bord local pour l'équipe d'agents Hermes : **coûts**, **agents en direct**, **mémoire Obsidian**.
Lecture seule sur les bases de Hermes (`state.db`, `kanban.db`) — aucune dépendance, bibliothèque standard Python.

## Lancer

```bash
cd C:\Users\PC\dev-team\tools\hermes-cockpit
python cockpit.py            # serveur + ouvre http://127.0.0.1:8765
python cockpit.py --text     # résumé texte dans la console
python cockpit.py --port 9000 --no-open
```

Double-clic possible sur `start.bat` (Windows).

## Ce qu'il affiche

| Bloc | Source | Contenu |
|---|---|---|
| **KPI coûts** | `state.db` → `sessions` | aujourd'hui / 7 j / 30 j / total : coût estimé, sessions, appels API, tokens in/out |
| **Agents en direct** | `kanban.db` → `tasks`, `task_runs` | tâches `running/ready/todo/blocked/review`, heartbeat, PID worker vivant (vérifié), dernière erreur |
| **Activité du board** | `kanban.db` | tâches par statut et par agent + 10 derniers runs (résultat, durée, erreur) |
| **Dépense par agent** | sessions rattachées aux tâches (titre) ou `profile_name` | barres + montant + nombre de sessions |
| **Dépense par modèle / origine** | `sessions.model`, `sessions.source` | desktop, kanban, cron, telegram, oneshot… |
| **Dernières sessions** | `sessions` | date, titre, agent, modèle, tokens, durée, coût |
| **Mémoire Obsidian** | coffre `OBSIDIAN_VAULT_PATH` ou `~/Documents/Obsidian Vault` | nombre de notes, notes récentes, recherche plein texte, lecture d'une note |
| **Profils & modèles** | `profiles/*/config.yaml` | modèle et fournisseur de chaque profil |
| **Gateway** | `gateway.pid` | actif (PID) ou arrêté |

Rafraîchissement automatique toutes les 5 s (case à cocher), bouton *Rafraîchir*, rafraîchissement par `^R`.

## Graphe Obsidian (`/graphe`)

Vue « neurones » du coffre Obsidian (équivalent de la vue *Graph view* d'Obsidian, intégrée au cockpit) :

- **Nœuds** = notes `.md` du coffre (rayon proportionnel au nombre de liens) ; **arêtes** = `[[wikilinks]]` et liens `*.md`.
- **Interaction** : clic sur un neurone → panneau de lecture de la note (les `[[liens]]` du texte sont cliquables),
  survol = voisins mis en évidence, molette = zoom, glisser le fond = déplacer, glisser un neurone = le fixer,
  recherche pour filtrer, boutons *Relancer* (simulation) et *Recentrer*.
- **Données** : `GET /api/vault/graph` → `{ok, path, nodes[{id,label,title,words,degree}], links[{source,target}]}`
  (même source que la section « Mémoire Obsidian » : `OBSIDIAN_VAULT_PATH` ou `~/Documents/Obsidian Vault`).
- Capture : `docs/graphe.png`.

## Fournisseur / modèles (`/config`)

Bascule entre l'abonnement **Nous Portal** et le compte **DeepSeek** pour tous les profils, depuis le navigateur :

- Écrit `profiles/*/config.yaml` (modèle + provider) et, en mode DeepSeek, recopie la clé racine `DEEPSEEK_API_KEY` dans chaque `.env` de profil.
- Sauvegarde avant écriture : `backups/cockpit-switch-<provider>-<horodatage>/` (`profiles/` + `.env`).
- `GET /api/config` → profils, jauges Nous (today/week/month + resets), modèles DeepSeek disponibles.
- `POST /api/config/switch` `{"provider":"nous"|"deepseek"}` → `{ok, provider, profiles, warning}`.
- Les workers **en cours** gardent leur modèle ; les nouvelles tâches prennent le changement. Pour la session principale, redémarrer le gateway.

## Bureau & communications (`/bureau`)

Vue « open space » : **un poste par agent** (les 12 profils), regroupés par unité (Dev, Média, hors unités).

- **État** : `Au travail` (tâche `running` + worker vivant), `En file` (tâche prête/en attente),
  `Bloqué` (tâche en échec), `Au repos`.
- **Poste** : pastille d'état, rôle, tâche en cours + heartbeat, modèle, tâches terminées, coût, dernière activité.
- **Communications entre agents** — flux unifié, filtrable par agent et par type :
  - `MSG` : commentaires de tâche (`task_comments`, auteur → agent assigné) ;
  - `TÂCHE` : délégation (créateur → assigné) ;
  - `LIVRÉ` : tâche terminée (assigné → créateur) avec le résumé ;
  - `ÉCHEC` : run en erreur (agent → créateur) avec le message ;
  - `LIEN` : dépendance entre tâches (`task_links`, parent → enfant).

Tout est dans `/api/data` (`desks`, `comms`), rafraîchi toutes les 5 s comme le reste.

## Coffre Obsidian

Par défaut : `C:\Users\PC\Documents\Obsidian Vault` (convention du skill `obsidian`).
Sinon, définir `OBSIDIAN_VAULT_PATH` (variable d'environnement ou ligne dans `~/.hermes/.env`).

## Limites connues

- Les tâches `crashed` / `blocked` anciennes restent visibles dans « Agents en direct » tant qu'elles ne sont pas archivées.
- Le coût est le coût **estimé** par Hermes (`estimated_cost_usd`) — pour le Nous Portal, c'est une estimation aux tarifs du catalogue, pas une facture.
- Le rattachement d'une session à une tâche se fait par **titre** (les workers kanban ne stockent pas l'id de la tâche dans `state.db`).
- Pas d'authentification : écouter sur `127.0.0.1` uniquement (comportement par défaut).

## Captures

`docs/cockpit.png`, `docs/cockpit-vault.png`, `docs/bureau.png`, `docs/bureau-comms.png`.
