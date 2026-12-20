# Chantier Hermes — vue 3D de l'équipe

Décor « chantier de construction » pour visualiser les 12 agents Hermes à leur poste,
en 3D dans le navigateur (Three.js), avec les **données réelles du cockpit**.

## Fichiers

| Fichier | Rôle |
|---|---|
| `maquette-1.html` | Maquette validée (états fictifs, code autonome). |
| `chantier.html` | **Version live** : données du cockpit (5 s), fiche agent, vue première personne. |
| `maquette-1-overview.png`, `maquette-1-dev.png` | Captures de la maquette. |
| `v2-overview.png`, `v2-fiche.png`, `v2-fps.png`, `v2-fps-fiche.png` | Captures de la v2. |

## Lancer

1. Cockpit démarré (API sur `http://127.0.0.1:8765/api/data`) :
   ```
   python C:/Users/PC/dev-team/tools/hermes-cockpit/cockpit.py --no-open --port 8765
   ```
   Le cockpit renvoie `Access-Control-Allow-Origin: *` pour que la page locale puisse lire l'API.
2. Ouvrir dans Chrome : **http://127.0.0.1:8765/chantier** (ou double-clic sur `chantier.html`).
   Le bandeau passe en vert « données live · cockpit ».
   Sans cockpit : bandeau orange « mode démo » (mêmes agents, états fictifs).

## Ce que montre la v3

- **États live** : anneau au sol, pastille d'étiquette et intensité de l'écran par état
  (vert au travail, bleu en attente, rouge bloqué, gris au repos) ; rafraîchi toutes les 5 s.
- **Animation** : les agents « au travail » tapent au clavier.
- **Fiche agent** : clic sur un agent en vue d'en haut, ou `E` en vue première personne →
  rôle, modèle, état, tâche en cours (statut, heartbeat), compteurs, coût, dernière activité,
  **liste des tâches actives** de l'agent.
- **Confier une tâche** : formulaire dans la fiche — **sélecteur « Pour »** (les 12 agents ; par défaut
  l'agent ouvert) + titre + description optionnelle → `POST http://127.0.0.1:8765/api/task` →
  `hermes kanban create --assignee <destinataire> --created-by chantier` → la tâche réelle part dans le
  board et le gateway la dispatche (≤ 60 s). Pas de popup de confirmation (l'envoi se fait au clic sur
  « Confier la tâche ») ; la réponse affiche `Tâche <id> créée (<statut>) → <destinataire>`. L'agent
  ouvert (celui qui donne) part avec sa brouette vers le destinataire.
- **Message direct** : section « Message direct » dans la fiche. Deux modes :
  - **rapide (défaut, ~1,5 s)** → `POST /api/chat {fast:true}` → proxy local `hermes proxy start` (port 8645)
    → modèle le plus rapide mesuré (`deepseek/deepseek-v4.1-flash-1017`) avec un prompt compact (rôle, état,
    tableau de bord de l'équipe sur une ligne, 3 derniers échanges) + l'historique de la conversation
    (10 messages), `max_tokens 220`, outil `confier_tache` disponible. Plancher réseau + modèle mesuré :
    ~1,3 s ; en dessous d'1 s c'est impossible avec cette API distante. Pas d'outils shell dans ce mode.
    **Mémoire projets** : le prompt inclut le contenu de `Obsidian Vault/Projets.md` et de
    `memories/MEMORY.md` (extraits, cache 60 s) → il connaît les projets (Todo App v2 Finances, extension
    Relance auto, Cockpit, dépôt GitHub…).
  - **Historique complet** : chaque échange (message, réponse, action `confier_tache`) est enregistré dans
    `<hermes_home>/chantier_chat.json` (400 messages max par agent) ; l'API `GET /api/chat/history?agent=<nom>`
    le restitue et la page le recharge à chaque ouverture de fiche. Le prompt du chat rapide remonte tout
    l'historique depuis la fin dans un budget de ~8000 caractères (au lieu des 10 derniers messages).
  - **session Hermès complète** (case à cocher, 20–40 s) → `POST /api/chat {fast:false}` →
    `hermes -p <agent> chat -Q -q "<message>"` avec `--resume <session_id>` : vraie session de l'agent
    (mémoire, skills, outils), réponse plus lente car chaque message relance le CLI Hermès (~10 s de démarrage).
  - Le proxy est démarré automatiquement par le cockpit s'il ne tourne pas (vérifié au démarrage et à chaque message).
- **Postes équipés** : chaque bureau a son écran, son **clavier** (touches dessinées sur texture) et sa souris.
- **Apparence humaine** : silhouette complète (tête avec mâchoire et oreilles, cou, torse, ceinture, bras à deux segments — manche, coude, avant-bras, main posée sur le clavier —, cuisses, genoux, tibias, chaussures), carnation et coiffure variées selon l'agent (5 carnations, 6 coiffures déterministes), casque de chantier à nervure (jaune, blanc pour le chef de projet).
- **Visages** : sourcils, deux **yeux** (blanc + iris + reflet), nez et **bouche** souriante qui s'ouvre quand il parle (capture `v15-humain.png`).
- **Traits variés par agent** (déterministes selon le nom) : carrure 0,94→1,06, lunettes rondes avec branches (architecte, dev-web, qa, maintenance), barbe + moustache (qa, devops, secu, default, video, marketing), cheveux longs avec mèches (dev-web, media-lead), chignon (enseignant), col de t-shirt, poche de poitrine, pantalon gris pour certains. Les yeux **clignent** toutes ~4 s et les bras **se balancent** en marchant (captures `v16-qa-lunettes-barbe.png`, `v17-ensemble.png`).
- **Écrans vivants** : le moniteur affiche un vrai contenu dessiné sur canvas — en-tête `nom · état`
  (bleu au travail, jaune en attente, rouge bloqué, gris au repos), la tâche en cours, et pendant
  25 s le dernier message échangé (le vôtre, sa réponse, ou « Nouvelle tâche : … » chez le destinataire).
- **Communication entre agents (bidirectionnelle)**
  - **Boucle de retour board** : un thread du cockpit lit `kanban.db` toutes les 2,5 s ; quand un agent
    commente une tâche ou en livre une (statut `done`), le **créateur** est réveillé — notification ajoutée
    à son historique + réaction automatique (chat rapide avec outils : il peut répondre, confier une tâche
    ou envoyer un message). Garde-fous : 4 réactions max par tâche, 12 par minute.
  - **Messagerie directe agent → agent** : outil `envoyer_message(to, message)` dans le chat rapide ;
    l'échange s'affiche en bulles balisées dans la fiche de l'émetteur (`→ agent : …` puis `agent → : réponse`)
    et de façon symétrique chez le destinataire (`agent → …`), et rejoint la carte « Échanges récents » ;
    le fil de l'agent ouvert se rafraîchit tout seul (poll 5 s).
    `POST /api/agent-message {from, to, message}` ; le destinataire répond en ~2 s (sans outils, pour
    éviter les boucles) ; message + réponse journalisés dans les historiques des deux agents.
- **Agents mobiles avec brouette** : chaque nouvel échange du board (`tâche`, `livré`, `msg`, `lien`)
  déclenche un déplacement. L'agent émetteur se lève (il a des **jambes et des chaussures** qui alternent
  en marchant), pousse une **brouette orange chargée**
  (briques, planches, profilés) jusqu'au poste du destinataire, **dépose les matériaux** au sol,
  revient à vide et se rassoit. Un destinataire inconnu (`user`, `chantier`) est remappé vers le
  chef de projet. Confier une tâche depuis la fiche déclenche aussi chef de projet → agent.
  Le poste (bureau, écran, chaise, anneau d'état) reste fixe ; seul l'agent (et son étiquette) se déplace.
  Files d'attente par agent ; dépôts plafonnés à 28 tas sur le chantier.
- **Échanges récents** : carte en haut à gauche (commentaires, tâches, livraisons, échecs, liens du board,
  **messages directs entre agents** — type `DIRECT`, journalisés dans `<hermes_home>/chantier_direct.json`),
  rafraîchie avec les mêmes données.
- **Vue première personne** : bouton « J'entre » → spawn dans le bâtiment DEV ;
  ZQSD / flèches pour marcher, souris pour regarder (clic pour capturer le pointeur),
  `E` pour ouvrir la fiche de l'agent le plus proche, `Échap` pour revenir.
- **Navigation** : boutons de vue (ensemble, DEV, MÉDIA, formation) ; vue d'ensemble = étiquettes compactes.

## API du cockpit utilisée

| Méthode | Route | Rôle |
|---|---|---|
| GET | `/api/data` | tout l'état (dont `desks[].active_tasks` et `comms`) |
| POST | `/api/task` | `{assignee, title, body}` → crée une tâche kanban ; validations titre/agent/taille, plafond 20 tâches/min, en-têtes CORS + `OPTIONS` |
| POST | `/api/chat` | `{assignee, message, fast?, reset?}` → message direct. `fast` (défaut) : proxy 8645 → réponse `{reply, elapsed, mode:"rapide", model}` (~2–6 s). `fast:false` : `hermes -p <agent> chat -Q -q` avec reprise de session (`{reply, session_id, elapsed, resumed}`, 20–40 s) |

## Sécurité et garde-fous

- Serveur en 127.0.0.1 uniquement ; `POST /api/task` valide l'agent contre les profils réels et limite les tailles.
- Le formulaire demande une confirmation (`confirm`) avant envoi ; côté serveur, 20 créations/minute max.
- Le cockpit reste en lecture seule pour le reste ; aucune autre écriture n'est exposée.

## Zones

- **Bureau du chef de projet** (estrade en bois, enseigne dorée, chevalet de plans) : `default` —
  l'orchestrateur, casque blanc, tenue bleu marine, 18 % plus grand, étiquette dorée « CHEF DE PROJET »
  toujours dépliée avec son rôle. Pour lui parler : bouton **« S'adresser au chef de projet »** dans la
  barre d'outils, pastille jaune au-dessus de l'estrade, ou clic sur lui / `E` à proximité.
- **Bâtiment DEV** (ossature béton ouverte, échafaudage, niveau partiel) : `architecte`,
  `dev-web`, `dev-mobile`, `qa`, `devops`, `secu`, `maintenance`.
- **Atelier MÉDIA** (ossature bois, bâche, table de montage) : `media-lead`, `video`, `marketing`.
- **Bureau formation** (conteneur ouvert) : `enseignant`.
- Décor : grue à tour, clôture/portail, camion, bétonnière, palettes, tuyaux, sable, cônes, barrières, cabane de chantier.

## Limites connues

- Collisions réduites aux gros volumes (grue, bétonnière, camion, cabanes, tas) ; on traverse poteaux et bureaux.
- Modèles 3D procéduraux (pas d'assets externes) — tout tient dans le fichier HTML.
- « Confier une tâche » crée une vraie tâche : le gateway la dispatche (≤ 60 s). Pas de brouillon ni d'annulation
  depuis la vue (archiver avec `hermes kanban archive <id>`).
- Chat : mode rapide sans outils ni mémoire persistante (contexte limité au tableau de bord du cockpit et
  à l'historique de la page) ; mode complet synchrone (pas de streaming), sessions mémorisées côté serveur
  (perdues au redémarrage du cockpit).
