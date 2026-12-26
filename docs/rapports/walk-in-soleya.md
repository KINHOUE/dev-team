# Walk-in Soleya — entrer dans la boutique en défilant

Page `/walk-in` de `apps/vitrine` : le visiteur commence devant la façade « SOLEYA », descend
l'allée en défilant et arrive au comptoir où l'attend le bouton d'action (WhatsApp, catalogue,
téléphone). Aucun déploiement effectué : tout est sur la branche `feat/soleya-walkin`.

## Référence walk-in retenue

**Ghost Gallery** — c'est la seule des sept références qui ne repose pas sur un film : le
visiteur avance dans un couloir en scrollant, les produits sont accrochés aux murs, et un clic
sur un produit l'ouvre. Soleya n'ayant pas de film de travelling caméra, c'est la marche qui
correspond ; elle a été réimplémentée **sans three.js** (aucune dépendance ajoutée) en CSS 3D
pur (`perspective` + `transform-style: preserve-3d`), avec le thème du design system Soleya.

## Plan de la marche (5 arrêts)

| p (0 → 1) | Ce que voit la caméra | Ce que dit / propose la page |
|---|---|---|
| 0 → 0,15 | Façade vitrée « SOLEYA — Chaussures pour toute la famille », porte ouverte sur le couloir | « Entrez dans la boutique » + ligne « Défilez pour entrer » |
| 0,175 → 0,42 | Allée homme (5 paires, murs gauche/droite, enseigne « Côté homme ») | « L'allée homme · pointures 39 à 46 » |
| 0,455 → 0,735 | Allée femme (6 paires, enseigne « Côté femme ») | « L'allée femme · pointures 35 à 42 » |
| 0,765 → 0,935 | Coin enfant (4 paires, enseigne « Coin enfant ») | « Le coin enfant · pointures 24 à 38 » |
| 0,945 → 1 | Mur du comptoir (marque + meuble), la caméra s'arrête devant | « Le bon pas vous attend. » + Commander sur WhatsApp · Voir le catalogue · Appeler |

Cliquer un panneau ouvre la fiche produit (panneau latéral desktop, feuille basse mobile) :
pointure obligatoire puis lien `wa.me` pré-rempli, même logique que les cartes de l'accueil.

## Fichiers

Créés :

- `apps/vitrine/src/walkin/walkModel.ts` — géométrie du couloir, répartition des panneaux,
  progression, lissage, arrêts (logique pure, testée).
- `apps/vitrine/src/walkin/walkContent.ts` — textes des arrêts, fenêtres de visibilité.
- `apps/vitrine/src/walkin/walkModel.test.ts` — 12 tests (63 au total avec les 51 existants).
- `apps/vitrine/src/walkin/walk-in.css` — scène 3D + surcouche (rôles `--ds-*` uniquement).
- `apps/vitrine/src/walkin/WalkStage.tsx` — décor 3D (sol, plafond, murs, façade, enseignes, panneaux, comptoir).
- `apps/vitrine/src/walkin/WalkOverlay.tsx` — légendes d'arrêt, rail cliquable, ligne d'appel, bloc final.
- `apps/vitrine/src/walkin/WalkProductPanel.tsx` — fiche produit et commande WhatsApp.
- `apps/vitrine/src/pages/WalkInPage.tsx` — page + moteur de scroll (`scrollY → p → --wi-p / --wi-cam`).

Modifié :

- `apps/vitrine/src/App.tsx` — route `/walk-in`.

## Lancer la prévisualisation

```bash
cd apps/vitrine
npm run dev
# puis http://localhost:5174/walk-in
```

(Serveur requis : `npm run dev` ; le déploiement Vercel n'est pas concerné ici.)

## Vérifications effectuées

- `npx tsc --noEmit` → 0 erreur.
- `npm test` → 7 fichiers, **63 tests verts** (51 existants + 12 nouveaux).
- `npm run build` → OK (avertissement de taille de chunk préexistant, lié au bundle global).
- Navigateur (Chromium via CDP), console sans erreur ni avertissement :
  - desktop 1440×900, tablette 820×1180, mobile 390×844, fenêtre courte 1280×520 ;
  - captures à chaque arrêt (entrée, porte, homme, femme, enfant, comptoir) ;
  - scroll avant/arrière : la caméra suit et l'arrêt actif change dans les deux sens ;
  - rail : clic sur « Femme » → p = 0,59 ; retour à p = 0,1 → arrêt « Entrée » ;
  - clic panneau → fiche ouverte (focus sur « Fermer la fiche »), pointure 38 → lien `wa.me`
    avec modèle + pointure, Échap → fermeture, scène intacte ;
  - `prefers-reduced-motion: reduce` → progression instantanée, chevron et transitions désactivés.

## Placeholders et limites (à lire avant toute mise en production)

- **Aucun fait réel inventé** : le catalogue, les prix, les pointures, les visuels produits et
  les coordonnées proviennent tels quels de `apps/vitrine/src/content/site.ts`, qui est déjà
  signalé comme contenu de démonstration (adresse, téléphone, e-mail, prix fictifs). La page
  reprend la mention existante « Site de démonstration, contenu fictif. » sur le bloc final.
- Les numéros de téléphone / WhatsApp pointent donc vers les valeurs de démonstration
  (`+225 07 00 00 00 00`) : à remplacer dans `content/site.ts` (ou via l'espace gérant).
- **Pas de film** : la marche est entièrement construite (CSS 3D + photos produits existantes),
  aucun média de stand-in n'a été utilisé ; il n'y a donc pas de crédit tiers à conserver.
- Avertissement préexistant : le script `predev`/`prebuild` (`sync-design-system.mjs`) resynchronise
  `apps/vitrine/design-system` depuis `packages/design-system` et modifie `package.json` de la
  copie vendorisée (écart préexistant hors périmètre de cette tâche).
