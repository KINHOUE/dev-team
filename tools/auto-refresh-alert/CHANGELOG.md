# Journal des versions

## 2.1.0 — la relance ne se fige plus

Correction du défaut signalé (« la page ne s'actualise plus automatiquement »), reproduit dans un banc
d'essai jsdom reproduisant la page Conciliator :

- **Cause racine** : les gabarits de modales AngularJS restent dans le DOM (`.modal-dialog` hors écran).
  Le garde d'activité testait leur simple présence, donc le rechargement était refusé **pour toujours**,
  sans aucune erreur visible. Seuls les dialogues **réellement affichés** (rect à l'écran, non masqués,
  opacité > 0) bloquent maintenant la relance.
- **Cause secondaire** : le garde comptait le chargement de la page comme une interaction, ce qui retardait
  le premier rechargement de 20 s (intervalle 4 s → rechargement à 24 s). Le garde ne part plus que d'une
  vraie action de l'utilisateur : le premier rechargement suit l'intervalle.
- **Suspension plafonnée** (`maxSuspendMs`, 2 min) : au-delà, la relance repart même si un dialogue est
  ouvert — sauf saisie en cours dans un champ.
- **Chien de garde** : vérifie toutes les 5 s que la boucle tourne et la relance si elle s'est arrêtée.
- **Surveillance de fin plafonnée** (`watchMaxMs`, 2 min) : un changement de route ou un écran indéterminé
  ne peut plus bloquer la reprise du cycle.
- **`startFrameReporter` manquant** : fonction appelée mais jamais définie (ReferenceError dans les iframes).
  Implémentée : activité + présence de tâche rapportées au cadre principal.
- **Pastille** mise à jour sur place (plus recréée deux fois par seconde) et **raison de la suspension
  affichée** ; la pastille indique aussi la durée de la suspension.
- **Diagnostic enrichi** : dialogues présents/visibles, `reload.blocker`, `reload.badgePresent`,
  dernier rechargement, dernière erreur, lignes de données réelles.
- **Popup** : bandeau d'état affichant la raison de la suspension.
- **Banc d'essai** : jsdom, 5 scénarios (liste vide, modales masquées, modale ouverte, tâche présente,
  plafond de suspension). Avant correction : 0 rechargement sur le scénario Conciliator ; après : 1
  rechargement à 4,1 s.

## 2.0.0 — revue complète

Corrections issues d'un audit du code et de 10 scénarios rejoués sur une réplique de Conciliator :

- **Reprise protégée** : en mode « liste vide », la relance ne reprend que lorsque le message d'absence
  réapparaît. Un écran qui n'affiche ni message ni ligne (document ouvert, panneau de filtres, chargement)
  ne déclenche plus rien.
- **Bannière conservée** : changer la pastille ne supprime plus la bannière.
- **Alerte unique multi-onglets** : deux onglets sur la même plateforme ne sonnent plus en même temps
  (fenêtre de 6 s ; le second affiche seulement la bannière).
- **Boucle unique** : une seule surveillance active à la fois (plus de doublons après plusieurs alertes).
- **Extrait de ligne** : la bannière reprend la première vraie ligne de données (hors en-tête).
- **Diagnostic** : panneau uniquement dans le cadre principal, nettoyage des anciens diagnostics (> 10 min),
  avertissement si le message à surveiller est vide.
- **Test de détection** : exécuté dans tous les cadres, meilleur résultat retenu (vide / N lignes / indéterminé).
- **Réinitialisation** : bouton « Réinitialiser la configuration » dans le popup.
- **Détection de tâche** : une tâche = message vide absent **et** au moins une ligne contenant une cellule.

## 1.10.0
Détection stricte par lignes de données réelles ; états vide / indéterminé explicites.

## 1.9.0
Correction du message « liste vide » non enregistré (cause racine) ; cadres techniques ignorés.

## 1.8.0
Garde d'activité : plus de rechargement pendant le travail.

## 1.7.0
Mode « le message liste vide disparaît ».

## 1.6.0
Durée d'affichage de la bannière réglable.

## 1.5.0
Bannière persistante, détection continue, cycle automatique.

## 1.4.0
URLs à ancre (#/route), suggestions de sélecteurs.

## 1.3.0
Détection dans les iframes, panneau de diagnostic.

## 1.2.0
Reprise automatique après tâche terminée, diagnostic.

## 1.1.0
Sélecteur visuel, badge d'icône, notification cliquable.

## 1.0.0
Version initiale.
