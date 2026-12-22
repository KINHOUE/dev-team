# Revue de conformité — Site vitrine Soleya (`apps/vitrine`)

- **Date** : 22 décembre 2026
- **Réviseur** : architecte (carte `t_c6997492`)
- **Objet** : implémentation `apps/vitrine` livrée par dev-web (carte `t_481c0153`, commit `ca730d06c32075306726091da9d22d4d879bbb90`)
- **Références** : `docs/vitrine-chaussures.md` (spec `t_aac21ef8`), corps de la carte `t_481c0153`
- **Périmètre** : contrôle uniquement, aucune modification de `apps/vitrine`. Ce rapport est le seul fichier créé.

## Verdict

**CONFORME** — aucun écart bloquant. Tous les contrôles obligatoires passent ; les quelques observations sont cosmétiques ou des choix documentés et assumés par l'implémenteur, sans impact sur la conformité.

---

## 1. Build & tests — ✅ vert

```
cd apps/vitrine && npm run typecheck && npm test && npm run build
```

| Commande | Résultat |
|---|---|
| `npm run typecheck` | `tsc --noEmit` — 0 erreur (strict) |
| `npm test` | Vitest : 3 fichiers, **20 tests passés** (theme 6, content 9, whatsapp 5), 0 échec |
| `npm run build` | Vite 5.4.21 — 154 modules, 0 erreur (dist : index.html 0.75 kB, CSS 47.21 kB, JS 400.02 kB, 2 woff2 Fraunces auto-hébergées) |

Sorties ré-exécutées par le réviseur le 22/12/2026 (non reprises de la carte parente).

## 2. Contenu & sections — ✅ conforme

- **Ordre figé respecté** (`HomePage.tsx`) : header collant → hero + réassurance → collection → boutique → avis → FAQ → footer.
- **15 produits** : homme 5, femme 6, enfant 4 (vérifié dans `src/content/site.ts` et en live : compteur Tous 15 / Homme 5 / Femme 6 / Enfant 4). Pointures présentes sur chaque produit, prix **entiers FCFA** (`28000`, `24500`, `9500`, …).
- **6 témoignages** (`testimonials`), note 4–5/5, texte ≥ 40 caractères.
- **FAQ : 5** entrées (≥ 4 exigé).
- **3 pages légales complètes** `/mentions-legales`, `/confidentialite`, `/cgv` — chacune porte la mention **« à faire valider par un juriste »** (test `content.test.ts` l'assert : `notice` contient cette chaîne ; rendu vérifié en live).
- **Contenu 100 % éditable dans `src/content/site.ts`** (identité, réassurance, catégories, produits, témoignages, FAQ, pages légales) avec le commentaire « contenu de démonstration à remplacer avant mise en production ».

## 3. Design system — ✅ conforme

- `src/theme.ts` : `soleyaTheme = { name: 'soleya', mode: 'light', accent: 'amber', overrides: {…} }` ; `resolveTheme(soleyaTheme)` exporté ; `ThemeProvider` reçoit la config dans `App.tsx`.
- **`auditTheme` vert** : test `theme.test.ts` — `auditTheme(soleya.tokens)` → **13 contrôles requis, 0 échec** ; contrastes texte/fond ≥ 4.5:1, `borderStrong`/`surface` ≥ 3:1, `accentContrast`/`accent` ≥ 4.5:1.
- **Aucune couleur en dur dans les composants** — preuve :
  - `grep -rnE "#[0-9a-fA-F]{3,8}\b" apps/vitrine/src --include=*.tsx --include=*.css` → **aucun résultat** ;
  - les seuls hex du dépôt sont dans `src/theme.ts` (tokens) et `src/content/site.ts` (coloris produits) — plus une fausse alerte « #4133 » dans une adresse de `site.ts` (fichier de toute façon autorisé) ;
  - `rgb(` n'apparaît que sous la forme `rgb(var(--ds-*))` (tokens sémantiques) dans `index.css` et le marqueur SVG de la carte.
- **DS réutilisé** : `ThemeProvider`, `resolveTheme`, `IconButton`, `cx` + tokens/rôles sémantiques. Déviation assumée et documentée par dev-web : `Card`/`Badge`/`Button`/`Tabs` non utilisés car ils imposent `rounded-lg`/`rounded-full`/`h-10`, contraires à la charte figée (`rounded-sm`, aucun `rounded-full`, cibles ≥ 44 px). Acceptable : la charte prime, et les composants compatibles sont bien consommés.
- **Copie vendorisée suivie par git** : `apps/vitrine/design-system` (38 fichiers) committée, **byte-identique** à `packages/design-system` (`diff -rq` vide sur `src/`, `tailwind.config.ts` et `tsconfig.json` identiques) ; `scripts/sync-design-system.mjs` lancé en `predev`/`prebuild`.
- `node_modules/` et `dist/` ignorés (`apps/vitrine/.gitignore`, confirmé par `git check-ignore`).

## 4. Illustrations SVG — ✅ conforme

- **Un composant par type** : 15 composants dans `src/illustrations/` (derby, sneaker, mocassin, bottine, baskets, sandale, escarpin, ballerine, sandale-talon, mule, bottine-chelsea, basket-enfant, sandale-enfant, chaussure-ecole, botte-pluie) + registre `illustrationRegistry` exhaustif (testé : 15 clés, chacune présente dans le catalogue).
- **Colorées par le coloris** : chaque illustration dérive 5–8 tons via `shade`/`tint` du `colorHex` du produit — aucun hex en dur dans les SVG.
- **`role="img"` + `<title>`** : via le cadre commun `ShoeSvg` (`role="img"`, `aria-label`, `<title>`, ombre au sol) ; `ProductIllustration` passe un titre « nom — coloris coloris ».
- **Qualité visuelle** : inspection du code SVG des 15 illustrations — chaque chaussure est construite en 7–13 tracés détaillés (semelle, talon, empeigne, contrefort, ouverture, lacets + œillets, coutures pointillées, bout rapporté, reflets), profil de côté cohérent. Aucun « rectangle bâclé » : les seuls `<rect>` sont des détails de 8–16 px (boucles, brides), pas des masses. Direction « retail éditorial chaleureux » respectée par les tokens (papier crème, encre, terre cuite) — pas de look indigo sombre ni pastel arrondi.

> **Limite de méthode** : le modèle de révision n'expose pas d'endpoint vision (les analyses d'image ont retourné « No endpoints found that support image input »). Le jugement visuel s'appuie donc sur le code SVG (détaillé et soigné) et sur les métadonnées des captures, pas sur un examen pixel par pixel. Les captures existent (25) aux bonnes dimensions et sans débordement (contrôle 6).

## 5. Fonctionnel — ✅ conforme (vérifié en live sur `vite preview`, port 4173)

- **Filtres** Tous/Homme/Femme/Enfant : compteur `aria-live` correct, grille 15/5/6/4 cartes (cliqué en live).
- **Pointures avec rupture** : pastilles désactivées/`line-through` pour les tailles hors stock ; produit « Sandale Plage » en **Rupture totale** (badge `Rupture`, bouton « Réassort prochainement »).
- **Sélection pointure → lien `wa.me` pré-rempli** : clic sur « 42 » du Derby Abidjan → `https://wa.me/2250700000000?text=…%20pointure%2042%20(Cognac)…` (message encodé avec modèle + pointure + coloris), `target="_blank" rel="noopener noreferrer"`.
- **Carte Leaflet** : `MapContainer` + `TileLayer` OSM + marqueur maison `.soleya-marker` + attribution « Leaflet | © OpenStreetMap contributors » (constatée en live) ; **repli texte** (`MapFallback`) avec adresse + lien itinéraire si les tuiles échouent (2 erreurs de tuile) ou après 8 s.
- **Ancres** de navigation : `#collection`, `#boutique`, `#avis`, `#faq` (header + menu mobile), `scroll-margin-top` sous header collant.
- **3 routes légales en accès direct** : `/mentions-legales`, `/confidentialite`, `/cgv` → HTTP 200 (rewrite SPA via `vercel.json` + fallback `vite preview`), `h1` corrects.
- **Remise en haut de page** : `ScrollManager` — vérifié en live (scrollY 3000 → navigation → scrollY 0).

## 6. Responsive & accessibilité — ✅ conforme

- **Captures présentes** : 25 PNG dans `apps/vitrine/screenshots/` — 12 desktop **1440×900** et 13 mobile **375×812** (fichiers 750×1624 = 375×812 @2× device-pixel-ratio, standard).
- **Aucun débordement** : `scrollWidth === clientWidth` **vérifié en live par le réviseur** sur les 4 routes aux 2 largeurs (375×812 et 1440×900) — résultat 375/375 et 1440/1440 partout.
- **Accessibilité** : `lang="fr"`, `title` + `meta description` (index.html), **skip-link** « Aller au contenu » (cible `#contenu`), **focus visible** (règle `:focus-visible` globale + `focus-visible:ring` sur les composants), **contrastes AA** (auditTheme 0 échec), cibles tactiles ≥ 44 px (`min-h-touch`/`min-w-touch`), `prefers-reduced-motion` respecté, `overflow-x: hidden` en garde-fou.

## 7. Git — ✅ conforme

- `git ls-remote origin main` = `ca730d06c32075306726091da9d22d4d879bbb90` = `HEAD` local (commit poussé).
- `git show --stat ca730d0` : le commit ne touche **que** `apps/vitrine/**` (aucun fichier hors périmètre ; `apps/web`, `apps/api`, `packages/`, racine intacts).

---

## Observations non bloquantes

1. **Captures mobile à 750×1624** : équivalent logique de 375×812 en @2×. Non bloquant ; purement cosmétique pour quiconque lit les dimensions de fichier.
2. **Emoji « 🐴 » dans le titre observé via le harnais de navigateur** : absent du code source, du HTML servi (`<title>Soleya — …</title>`) et du bundle `dist` (greppés) — bruit du harnais de test, pas un défaut de l'app.
3. **Non-réutilisation de `Button`/`Badge`/`Card`/`Tabs` du DS** : choix assumé et documenté (conflit de styles avec la charte figée). La charte visuelle prime ; les composants compatibles (`ThemeProvider`, `resolveTheme`, `IconButton`, `cx`, tokens) sont bien consommés. À terme, un variant de ces composants aligné sur la charte serait plus propre, mais ce n'est pas bloquant.
4. **`phoneE164` masqué (`+225****0000`)** : conservé littéralement depuis la spec pour `tel:` ; à remplacer par le vrai numéro avant mise en production (déjà signalé dans les limites de la carte parente).

## Limites de la revue

- Pas d'audit de sécurité (carte secu suivante).
- Pas de test sur l'URL déployée en ligne (carte devops suivante).
- Contenu et identifiants légaux fictifs (à valider par un juriste).
- Carte dépendante du réseau (tuiles OSM) ; repli texte vérifié par conception, tuiles chargées en live lors de la revue.
