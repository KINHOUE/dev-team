# Design system — v2 (05/12/2026)

Référence de travail pour toute interface web ou mobile du monorepo.

## 1. Source unique et synchronisation

- **Source de vérité** : `packages/design-system`.
- **Web** consomme une copie vendorisée `apps/web/design-system` (Vercel déploie `apps/web` seul et n'envoie pas `packages/`).
- La copie est **synchronisée automatiquement** :
  - en local, `predev` et `prebuild` de `apps/web` appellent `scripts/sync-design-system.mjs` ;
  - sur Vercel, le lanceur `apps/web/scripts/sync-design-system.mjs` constate l'absence du monorepo et laisse la copie versionnée en place.
- Ne jamais modifier `apps/web/design-system` à la main : la prochaine synchro écraserait le changement.

## 2. Tokens

| Famille | Fichier | Contenu |
|---|---|---|
| Couleurs | `src/tokens/colors.ts` | 7 échelles d'accent + neutres (jamais utilisées directement) |
| Rôles sémantiques | `src/theme/build.ts` | `background`, `surface`, `text`, `accent`, `danger`… — seul contrat des composants |
| Espacements | `src/tokens/spacing.ts` | base 4 px |
| Typographie | `src/tokens/typography.ts` | tailles + interlignes |
| Rayons / ombres | `src/tokens/radius.ts`, `shadows.ts` | — |
| Mouvement | `src/tokens/motion.ts` | durées 120/180/260 ms, courbes standard/decelerate/accelerate/spring |
| Empilement | `src/tokens/zIndex.ts` | base → sticky → overlay → modal → popover → toast → tooltip |
| Points de rupture | `src/tokens/breakpoints.ts` | sm 640 → 2xl 1536 (miroir Tailwind) |
| États | `src/tokens/states.ts` | opacité désactivée, voiles hover/active, anneau de focus, cible tactile 44 px |

### Règles de contraste (vérifiées automatiquement)

- L'accent des zones cliquables est choisi à la construction du thème : la nuance la plus vive garantissant **4.5:1 avec du texte blanc** (indigo/violet/bleu/rose = 600 ; cyan/émeraude/ambre = 700).
- `borderStrong = #71717a` : bordure des contrôles (champ, select, bouton secondaire) à **3:1** sur la surface — exigence WCAG 1.4.11.
- Les séparateurs décoratifs (`border`) restent mesurés mais ne sont pas soumis au 3:1 (exemption décorative), et l'audit les affiche en « info ».
- Cibles tactiles : classe `min-h-touch` / `w-touch` (44 px).

## 3. Composants disponibles

`Button` · `IconButton` · `Card` · `Badge` · `Input` · `Select` · `Switch` · `Tabs` · `Progress` · `Skeleton` · `Tooltip` · `EmptyState` · `Dialog` · `Toast` (+ `ToastProvider`, `useToast`).

Garanties a11y systématiques : `focus-visible` sur tous les éléments interactifs, libellés accessibles (aria-label / aria-labelledby), rôles ARIA (`dialog`, `switch`, `progressbar`, `tab`, `tooltip`, live regions), focus piégé et restitué dans `Dialog`, fermeture par Échap.

`Dialog` remplace toute modale bricolée : utiliser `<Dialog open onClose title description footer size>`.

`Toast` doit être monté une fois : `<ToastProvider>` autour de l'application, puis `const { toast } = useToast()`.

## 4. Galerie vivante

- `npm run design` dans `apps/web` ouvre `/design.html` (build inclus : `vite build` produit `design.html`).
- Contenu : sélecteur des 7 thèmes, **audit de contraste WCAG** en direct, rôles de couleur, typographie, espacements/rayons/ombres, boutons, formulaires, onglets, progression, skeletons, dialog, toast, état vide, mouvement.
- En production : `https://web-blond-zeta-0qhsvs6qxj.vercel.app/design.html` (page `noindex`).
- Pièges connus :
  - `vercel.json` exclut `design.html` et `assets/` de la réécriture SPA (`source: /((?!design\.html|assets/).*)`) — sinon la page renvoie `index.html` ;
  - le service worker précache la galerie : après un déploiement, désinscrire le SW ou recharger sans cache pour voir la nouvelle version.

## 5. Contrôle de contraste

`src/theme/contrast.ts` expose `contrastRatio`, `relativeLuminance`, `auditTheme(tokens)` et `summarizeContrast(checks)`.
13 couples sont testés par thème (texte sur fond, texte sur surface, texte atténué, texte sur accent, danger/succès/alerte/info sur surface, bordure de contrôle, accent atténué en UI, etc.).

**État actuel : 13/13 conformes sur les 7 thèmes** (dark, light, ocean, forest, sunset, rose, violet).

## 6. Mobile

`apps/mobile/src/theme` ne redéfinit aucune couleur : il appelle `resolveTheme(nom)` du paquet et convertit les tokens px en nombres React Native. Tout ajustement d'accent ou de contraste se fait donc **une seule fois**, dans `packages/design-system`.

## 7. Ce qui reste à faire

- Tests unitaires des composants (vitest + testing-library) et tests a11y automatisés (axe).
- Formulaire complet (`Field`) si le nombre de champs continue de croître.
- Icônes et graphiques (donut, barres) à remonter du web vers le paquet.
- `Toast` à brancher dans l'application (aujourd'hui utilisé par la galerie seulement).
