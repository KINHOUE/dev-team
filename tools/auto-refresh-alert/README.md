# Relance auto — alerte nouvelle tâche

Extension Chrome / Chromium / Edge (Manifest V3) pour les plateformes où il faut **actualiser en boucle en attendant une tâche** :
elle recharge la page à intervalle régulier, s'arrête dès qu'une tâche apparaît, puis joue un son et affiche une notification cliquable.

## Installation

Chrome / Chromium / Edge :

1. Ouvrir `chrome://extensions` (Edge : `edge://extensions`)
2. Activer **Mode développeur**
3. **Charger l'extension non empaquetée** → choisir ce dossier
4. Épingler l'icône depuis le menu puzzle

`chromium --load-extension=$HOME/relance-auto` fonctionne aussi, mais uniquement pour la session en cours.

## Configuration

1. Ouvrir la page de la plateforme, cliquer sur l'icône de l'extension.
2. **Utiliser cette page** → l'adresse surveillée est enregistrée (l'extension ne s'active que là).
3. Choisir la méthode de détection :
   - **Sélecteur visuel (recommandé)** : cliquer **Viser un élément dans la page**, puis cliquer la tâche dans la page.
     Les éléments sont encadrés au survol ; l'extension choisit un sélecteur qui vaut pour **toutes** les tâches
     (elle refuse les identifiants uniques du type `data-task="42"`, qui rateraient la tâche suivante),
     l'enregistre et recharge l'onglet pour démarrer aussitôt. `Échap` annule.
   - **Sélecteur CSS** saisi à la main (`.task-row`, `#file-attente tr`…).
   - **Le message « liste vide » disparaît** (recommandé pour Conciliator) : on indique le message affiché
     quand il n'y a rien (ex. « Aucune donnée »). Une tâche est retenue seulement si le message a disparu **et**
     qu'une vraie ligne de données est présente (cellule `td`/`gridcell`). Un écran intermédiaire — panneau
     de filtres ouvert, chargement, en-tête seul — ne déclenche donc rien.
   - **Texte visible** : un texte qui n'apparaît que s'il y a une tâche (ex. « Prendre la tâche »).
4. Régler l'**intervalle** (secondes) et l'**attente de chargement** (temps laissé à la page pour afficher la tâche après rechargement).
5. Activer l'interrupteur, puis **Tester** pour vérifier le son.

## Ce qui se passe

- Pendant l'attente : pastille en bas à gauche « Relance dans N s · X rechargements » (bouton *Arrêter*).
- **Badge sur l'icône** : nombre de rechargements (`12`), `!` vert après une alerte, `✓` après un sélecteur visé.
- Tâche détectée : bannière verte avec le texte de la tâche, **son** (carillon / bips / cloche) et **notification système**.
  Un clic sur la notification ramène sur l'onglet (fenêtre remise au premier plan).
- **Chaque détection remet le compteur à zéro** : les rechargements repartent de 0 pour la nouvelle tâche.
- Une tâche **différente** de la précédente resonne, même si une alerte a déjà eu lieu dans l'onglet.
- **La bannière est temporaire** (5 s par défaut) et réglable : *Aucune* (son + notification seulement),
  *3 s*, *5 s*, *10 s*, ou *Rester jusqu'à la fin du traitement*.
- **Garde d'activité** : si tu cliques, tapes ou fais défiler la page, le rechargement est reporté
  (la pastille affiche « Relance suspendue — vous utilisez la page ») et n'a lieu qu'après un délai de calme.
  Objectif : ne jamais perdre une saisie en cours. Un dialogue **réellement affiché** (`.modal`, `[role="dialog"]`)
  bloque aussi la relance — une modale seulement présente dans le DOM mais masquée ne bloque plus rien.
- **Suspension plafonnée, mais seulement après un silence** : une suspension ne dure jamais indéfiniment,
  toutefois les plafonds ne comptent que le **temps d'inactivité**, jamais le temps passé sur la page.
  Fenêtre réellement ouverte : 5 min sans aucune action ; écran de traitement d'une tâche : 10 min sans
  aucune action. Tant que tu cliques, tapes ou fais défiler, la relance attend — une tâche longue ne peut
  plus être coupée en plein travail. Un champ au focus (y compris dans une iframe) bloque aussi.
- **Chien de garde** : toutes les 5 s, l'extension vérifie que la boucle de relance est vivante ; si elle s'est
  arrêtée (erreur, état incohérent), elle la relance sans intervention.
- **Reprise sûre** : en mode « liste vide », la relance ne reprend que lorsque le message d'absence réapparaît.
  Ouvrir un document, ouvrir les filtres ou laisser un écran intermédiaire ne déclenche donc jamais de rechargement.
- **Reprise 100 % automatique** (activée par défaut) : dès que la tâche disparaît — donc une fois traitée — la page se
  recharge d'elle-même, sans clic, et le cycle repart de zéro. La bannière disparaît avec le rechargement.
- **Détection continue** : la page est scrutée chaque seconde, même pendant le compte à rebours. Une tâche qui apparaît
  entre deux rechargements déclenche l'alerte immédiatement, sans attendre l'échéance.
- Un bandeau en haut du popup indique l'état en direct : *En attente d'une tâche* ou *Tâche détectée*.

## Réglages

| Réglage | Rôle |
|---|---|
| Intervalle | Délai entre deux rechargements (min. 3 s) |
| Attente chargement | Temps accordé à la page pour afficher la tâche après un rechargement |
| Son | Carillon (accord montant), Bips, Cloche — volume réglable |
| Bannière | Aucune / 3 s / 5 s / 10 s / permanente — durée d'affichage dans la page |
| Page surveillée | Préfixe d'URL ; l'extension ne fait rien ailleurs |
| Viser un élément | Sélection par clic dans la page (survol encadré, Échap pour annuler) |
| Reprendre automatiquement | Recharge la page dès que la tâche n'est plus visible (tâche terminée) |
| Seuil de fin | Nombre de relevés sans tâche avant de considérer qu'elle est traitée (3 par défaut, soit ~6 s) |
| Ne pas recharger pendant l'activité | Aucun rechargement tant que la page a reçu une action (clic, touche, saisie, défilement) dans les N dernières secondes — 20 s par défaut |
| Tester la détection | Sélecteur : nombre d'éléments. Mode liste vide : indique si la liste est vide (surveillance active) ou combien de lignes sont affichées |
| Diagnostic | Version, dernier rechargement, dernière alerte, dernière erreur, bouton *Recharger* |
| Diagnostic de la page | Ouvre un panneau dans la page : URL, iframes, comptage du sélecteur, éléments candidats, extrait de texte (bouton *Copier*) |

## Mettre à jour l'extension

Remplacer les fichiers du dossier installé (ou re-décompresser l'archive par-dessus), puis dans
`chrome://extensions` cliquer la flèche **↻** de la carte de l'extension, et recharger l'onglet de la plateforme.

## Notes techniques

- Le son est joué dans un **document offscreen** (`offscreen.html`) : seul contexte où Chrome autorise l'audio
  sans interaction utilisateur. Un `new Audio()` dans la page serait bloqué par la politique d'autoplay.
- Le son est **synthétisé** (Web Audio) : aucun fichier audio à embarquer.
- La détection est réévaluée toutes les 200 ms pendant la fenêtre d'attente (8 s par défaut), ce qui couvre les pages
  qui remplissent la liste après coup (XHR / WebSocket).
- **Iframes** : le script est injecté dans tous les cadres ; les cadres internes rapportent au cadre principal
  (`postMessage`), qui décide seul d'alerter et de recharger — jamais deux rechargements en parallèle.
- La page surveillée est comparée **par origine** en plus du chemin : les routes internes de l'application
  et les iframes du même site déclenchent bien la surveillance.
- L'échéance de rechargement est calculée sur un horodatage fixe : le compte à rebours reste juste
  même si l'onglet est en arrière-plan.
- Après une alerte, la disparition de la tâche doit être confirmée sur plusieurs relevés (`resumeMisses`, 3 par défaut)
  pour éviter qu'un simple rafraîchissement de la liste soit pris pour une tâche terminée.
- Le sélecteur visuel remonte du point cliqué jusqu'au premier élément portant un id, un attribut de test
  ou une classe stable, puis vérifie que le sélecteur correspond à un nombre raisonnable d'éléments.
- Un sélecteur invalide affiche une bannière rouge et écrit `lastError` dans le stockage (aucun échec silencieux).

## Si quelque chose ne se relance pas

Ouvrir le popup et regarder **Diagnostic** :

| Ce qu'on voit | Cause probable |
|---|---|
| « Autre page — relance en pause » | l'adresse ouverte ne commence pas par la page surveillée → *Utiliser cette page* |
| « Désactivée » | l'interrupteur est sur arrêt |
| « Tester la détection » → 0 élément | le sélecteur ne correspond à rien sur la page actuelle |
| « Tester la détection » → « message à surveiller vide » | le champ texte est vide : mettre « Aucune donnée » |
| « Tester la détection » → sélecteur invalide | erreur de syntaxe CSS |
| « Dernière erreur » non vide | le message exact est affiché tel quel |
| La pastille affiche « Relance suspendue — … » | la page a reçu une interaction récente, un dialogue est ouvert, ou le plafond de 2 min est atteint : rien à faire, la relance repart seule |
| La pastille n'apparaît pas du tout | le script n'est pas actif sur cette page : « Utiliser cette page », puis recharger l'onglet (F5) |
| Diagnostic → `reload.badgePresent: false` | la boucle de relance n'est pas lancée sur cet onglet : recharger l'onglet |
| Le sélecteur trouve des éléments dans le **cadre principal** mais la page semble vide | le contenu utile est dans une **iframe** : c'est géré (les cadres rapportent au cadre principal), mais vérifier avec *Diagnostic de la page* |

### Applications à ancre (`#/route`)

Les applications AngularJS changent de page via l'ancre (`https://site/#/reader/tasks/assigned`).
La comparaison d'URL ignore l'ancre et retombe sur l'origine : la surveillance ne se coupe donc pas
quand l'application change de route. « Utiliser cette page » enregistre l'origine dans ce cas.

### Diagnostic de la page

Bouton **Diagnostic de la page** : un panneau s'ouvre dans la page avec un JSON copiable —
URL, page surveillée, sélecteur, nombre d'éléments trouvés, iframes (`src`, même origine ou non),
comptages des balises candidates (`tr`, `[role="row"]`, `[class*="document"]`…), **lignes de données réelles**,
**dialogues présents dans le DOM et réellement visibles**, **état de la relance** (`reload.blocker`,
`reload.badgePresent`, dernier rechargement, dernière erreur) et 900 caractères du texte visible.
C'est ce qu'il faut m'envoyer si la détection ou la relance ne fonctionne pas : il contient la réponse.

Le panneau liste aussi des **suggestions** de sélecteurs (`.document`, `[ng-repeat*="document"]`, `tbody tr`,
`[role="row"]`, `[class*="task"]`… avec le nombre d'éléments correspondants). Le popup affiche ces suggestions
sous forme de boutons : un clic remplit et enregistre le sélecteur, puis recharge la page.

## Limites

- Le navigateur doit rester ouvert ; l'onglet peut être en arrière-plan, pas fermé.
- Si la plateforme exige une session, elle doit être déjà ouverte (aucune connexion automatisée, aucun mot de passe stocké).
- Détection DOM uniquement (sélecteur ou texte) : pas de reconnaissance d'image ni de lecture réseau.
- Une seule page surveillée à la fois.
