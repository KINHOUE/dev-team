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
2. Ouvrir `chantier.html` dans Chrome (double-clic). Le bandeau passe en vert « données live · cockpit ».
   Sans cockpit : bandeau orange « mode démo » (mêmes agents, états fictifs).

## Ce que montre la v2

- **États live** : anneau au sol, pastille d'étiquette et intensité de l'écran par état
  (vert au travail, bleu en attente, rouge bloqué, gris au repos) ; rafraîchi toutes les 5 s.
- **Animation** : les agents « au travail » tapent au clavier.
- **Fiche agent** : clic sur un agent en vue d'en haut, ou `E` en vue première personne →
  rôle, modèle, état, tâche en cours (statut, heartbeat), compteurs, coût, dernière activité.
- **Vue première personne** : bouton « J'entre » → spawn dans le bâtiment DEV ;
  ZQSD / flèches pour marcher, souris pour regarder (clic pour capturer le pointeur),
  `E` pour ouvrir la fiche de l'agent le plus proche, `Échap` pour revenir.
- **Navigation** : boutons de vue (ensemble, DEV, MÉDIA, formation) ; vue d'ensemble = étiquettes compactes.

## Zones

- **Bâtiment DEV** (ossature béton ouverte, échafaudage, niveau partiel) : `default`, `architecte`,
  `dev-web`, `dev-mobile`, `qa`, `devops`, `secu`, `maintenance`.
- **Atelier MÉDIA** (ossature bois, bâche, table de montage) : `media-lead`, `video`, `marketing`.
- **Bureau formation** (conteneur ouvert) : `enseignant`.
- Décor : grue à tour, clôture/portail, camion, bétonnière, palettes, tuyaux, sable, cônes, barrières, cabane de chantier.

## Limites connues / suite possible

- Pas encore de « confier une tâche » depuis la vue (il faudrait un endpoint d'écriture côté cockpit
  appelant `hermes kanban create`).
- Collisions réduites aux gros volumes (grue, bétonnière, camion, cabanes, tas) ; on traverse poteaux et bureaux.
- Modèles 3D procéduraux (pas d'assets externes) — tout tient dans le fichier HTML.
