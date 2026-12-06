# Journal des versions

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
