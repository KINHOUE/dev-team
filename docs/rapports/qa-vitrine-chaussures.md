# Rapport QA — Site vitrine Soleya (`apps/vitrine`)

- **Date** : 22 décembre 2026
- **Auteur** : QA (carte `t_bfc6fc6d`)
- **Objet** : QA fonctionnel, responsive, accessibilité et visuel du build de production de `apps/vitrine` (Soleya)
- **Références** : `docs/vitrine-chaussures.md` (spec `t_aac21ef8`), `docs/rapports/revue-vitrine-chaussures.md` (revue `t_c6997492`), carte `t_481c0153` (décisions figées)
- **Commit testé** : `ca730d0` (`feat(vitrine): site vitrine Soleya…`) — HEAD au démarrage : `07a5380` (rapport de revue)
- **Périmètre** : aucun fichier de `apps/vitrine` modifié. Seul fichier créé/committé : `docs/rapports/qa-vitrine-chaussures.md`. Captures : `docs/rapports/assets/qa-vitrine/` (22 PNG, 6,8 Mo, **non committés**).

## Verdict

**VALIDÉ** — aucune anomalie bloquante ou majeure. **75 cas exécutés, 75 réussis, 0 échoué** (détail § 4). Aucune carte `fix:` créée. Les observations restantes sont cosmétiques ou relèvent des cartes suivantes (`secu`, `devops`) ; elles sont listées au § 5.

---

## 1. Environnement et méthode

| Élément | Valeur |
|---|---|
| OS | Windows 11 (shell bash/MSYS) |
| Node / npm | v24.12.0 / 11.6.2 |
| Navigateur | Chromium headless 145.0.0.0 (harnais `browser_exec`, session locale) |
| Serveur | `npm run preview` (Vite 5.4.21) → `http://localhost:4173`, build `dist/` de production |
| Viewports | 1440×900 (desktop, DPR 1), 768×1024 (tablette), 375×812 mobile tactile (DPR 2, captures 750×1624) |
| Outils | CDP (console, réseau, `Emulation`, `Input`, `CSS.forcePseudoState`), `getComputedStyle`, `getBoundingClientRect`, `performance.getEntriesByType('resource')`, script Python de contraste WCAG |

Méthode : build de production réellement exécuté puis servi ; tests pilotés sur le site en marche (pas de mock) ; hooks `console.error`/`warn`/`error`/`unhandledrejection` et erreurs de ressources réinstallés sur un onglet neuf avant la passe finale ; tuiles OSM réellement chargées (et bloquées via `Network.setBlockedURLs` pour le repli) ; calcul de contraste refait indépendamment en Python ; captures relues une par une.

---

## 2. Build, tests et serveur — sorties réelles

```
cd apps/vitrine && npm ci && npm run typecheck && npm test && npm run build
```

| Étape | Résultat réel |
|---|---|
| `npm ci` | exit 0 ; `8 vulnerabilities (4 moderate, 1 high, 3 critical)` signalées par npm (voir § 5) ; `npm audit --omit=dev` → 2 vulnérabilités (1 moderate, 1 high, `react-router` / `react-router-dom`, ReDoS GHSA-x8j4-g9rr-8j87) |
| `npm run typecheck` | `tsc --noEmit` — 0 erreur |
| `npm test` | Vitest 2.1.9 : `Test Files 3 passed (3)`, `Tests 20 passed (20)` — theme 6, content 9, whatsapp 5 |
| `npm run build` | `vite v5.4.21 … ✓ 154 modules transformed`, `✓ built in 5.24s` |
| `dist/` | `index.html` 0,75 kB · `index-BKhZ-bAQ.css` 47,21 kB (gzip 13,04 kB) · `index-C34WSrdL.js` 400,02 kB (gzip 122,74 kB) · `fraunces-…normal` 36,44 kB · `fraunces-…italic` 45,55 kB · `favicon.svg` 577 o · total 533 Ko |
| `npm run preview` | HTTP 200 + `Content-Type` corrects pour `/`, `/mentions-legales`, `/confidentialite`, `/cgv`, `/nimportequoi`, les 2 assets, `favicon.svg` |

---

## 3. Ce qui a été observé en live (synthèse)

- **Accueil** : `HEADER` (sticky, 81 px) → `SECTION` hero (736 px) → `SECTION` réassurance `bg-accent-soft` (99 px, 4 items) → `SECTION#collection` → `SECTION#boutique` → `SECTION#avis` → `SECTION#faq` → `FOOTER`. Ordre figé respecté, aucun trou.
- **Console/réseau** : `window.__qa_errors = []`, `window.__qa_res_err = []`, 0 ressource locale ≥ 400 sur les 5 routes et après interactions (filtres, pointures, FAQ, zoom carte). Seuls hôtes externes : `a|b|c.tile.openstreetmap.org` (12 tuiles `complete && naturalWidth=256` sur 12). Cookies : `""` ; `localStorage` 0 ; `sessionStorage` 0 ; `navigator.serviceWorker.controller` null.
- **Catalogue** : 15 `article[data-product-id]`, filtres 15/5/6/4, compteur `aria-live` « 15 modèles » / « 5 modèles sur 15 » / « 6 modèles sur 15 » / « 4 modèles sur 15 ». 15/15 illustrations SVG visibles (270×183 px, 7 à 15 `path`, 1 258–2 919 caractères de SVG, `role="img"` + `aria-label` + `<title>`). Prix conformes à la spec (28 000, 24 500, 26 000, 32 500, 29 500, 15 500, 27 000, 18 500, 24 000, 19 500, 31 000, 12 500, 9 500, 14 000, 13 000 FCFA). Badges : 3 `Nouveauté` (Sneaker Cocody, Escarpin Riviera, Basket Petit Foot), 1 `Rupture` (Sandale Plage, 11 pointures 24–34 toutes désactivées, CTA remplacé par « Réassort prochainement »). Ruptures partielles : 43 (Derby), 44 et 45 (Mocassin), 38 (Escarpin), 36 (Bottine Chelsea) — toutes `disabled`, `line-through`, `color rgb(92,82,70)`, `cursor: not-allowed` ; le clic sur 43 ne modifie pas le lien.
- **WhatsApp** : clic sur 42 → `https://wa.me/2250700000000?text=Bonjour%20Soleya%20%F0%9F%91%8B%2C%20je%20souhaite%20commander%20le%20mod%C3%A8le%20%C2%AB%20Derby%20Abidjan%20%C2%BB%20en%20pointure%2042%20(Cognac).%20Est-il%20disponible%20%3F` ; clic sur 44 → pointure 44 ; `target="_blank" rel="noopener noreferrer"`.
- **Boutique** : `.leaflet-container` 605×458 (desktop) ; 12/12 tuiles OSM chargées ; marqueur `.soleya-marker` ; zoom `+`/`−` 44×44, passage de z15 à z16 (tuiles `16/…` après clic clavier) ; attribution « Leaflet | © OpenStreetMap contributors » ; clic marqueur → popup « **Soleya** / Angré 8e Tranche, Rue L112, Cocody » ; adresse, `tel:+225****0000`, `wa.me` générique, `mailto:contact@soleya.ci`, horaires Lun–Sam 8h30–19h30 / Dim 10h00–14h00, itinéraire `https://www.openstreetmap.org/directions?to=5.3985%2C-3.9780` (`_blank`, `noopener noreferrer`). Tuiles bloquées via CDP → bloc `[data-testid="map-fallback"]` 605×458 : « La carte n’a pas pu être chargée. », adresse complète, lien itinéraire, carte absente du DOM, `scrollWidth === clientWidth` ; déblocage + rechargement → 12 tuiles rechargées, aucun fallback.
- **Avis** : 6 cartes ; 5 SVG étoile par carte avec `aria-label="Note : 5 sur 5"` (×4) ou « Note : 4 sur 5 » (×2) ; noms, quartiers, produits, dates et textes conformes à la spec ; moyenne « 4,7 / 5 · 6 avis clients » = 28/6 = 4,67 arrondi correct.
- **FAQ** : 5 `<button aria-expanded aria-controls="faq-panel-N">` de 72 px ; panneaux présents avec les 5 réponses complètes ; un seul ouvert à la fois au clic ; Entrée et Espace basculent l’état ; focus visible (outline accent 2 px).
- **Pages légales** : accès SPA par les liens du footer **et** accès direct (HTTP 200) ; `document.title` propres (« Mentions légales — Soleya », « Politique de confidentialité — Soleya », « Conditions générales de vente — Soleya ») ; `h1` correct ; bouton « Retour à l’accueil » (44 px, fond `rgb(180,69,31)`, texte blanc, présent en haut et en bas) → `/` avec `scrollY = 0` ; contenus complets (mentions 5 sections, confidentialité 7, CGV 9 articles) ; mention « Modèle fourni à titre indicatif — à faire valider par un juriste avant mise en production. » sur les 3.
- **Ancres** : clic réel sur Collection / La boutique / Avis / FAQ → `#…`, section à 88 px sous le header (81 px) ; lien profond `/#avis` → `avisTop = 88` ; `/nimportequoi` → `Navigate replace` vers `/`, accueil rendu (non vide), URL finale `/`.
- **Responsive** : `scrollWidth === clientWidth` sur les 5 routes × 3 tailles (375/375, 768/768, 1440/1440 ou 1425/1425 quand la barre de défilement prend 15 px). Aucun élément visible hors viewport hors `Leaflet`. Aucun texte tronqué utile (seuls le skip-link `sr-only` et le filigrane décoratif « Soleya » du hero sont masqués). Grilles : 1 col 375 / 2 col 768 / 3 col 1440. Menu mobile : bouton 44×44 `aria-label`/`aria-expanded`/`aria-controls="menu-mobile"`, 4 ancres + CTA « Appeler — +225 07 00 00 00 00 », fermeture au clic réel sur un lien (header 334 → 65 px) et à Échap.
- **Accessibilité** : 14 premiers arrêts de tabulation logiques (skip-link → logo → 4 ancres → Appeler → 2 CTA hero → 4 filtres → pointure 39) ; focus visible via `outline` 2 px et `box-shadow` accent ; skip-link « Aller au contenu » caché au repos (1×1) puis visible à (16,16) au focus, mène à `#contenu` ; `lang="fr"`, `<title>`, meta description ; 1 seul `h1`, landmarks header/nav/main/footer, tous les `aria-labelledby` résolus ; 16 SVG `role="img"` tous nommés, 63 SVG décoratifs `aria-hidden="true"`, aucun SVG sans nom non masqué ; `prefers-reduced-motion` → `scroll-behavior: auto`.
- **Contrastes** : `auditTheme` vert (test Vitest « passe auditTheme sans aucun échec ») ; recalcul indépendant Python (formule WCAG 2.1) sur 22 couples : **0 échec** — ex. texte/fond 15,54 ; texte/surface 16,63 ; atténué/surface 7,26 ; blanc/accent 5,51 ; blanc/accentHover 7,20 ; borderStrong/surface 5,58 (≥ 3) ; danger/surface 6,22 ; accent/surface 7,73.

---

## 4. Matrice de tests (75 cas)

Statuts : **RÉUSSI** / ÉCHOUÉ / NON TESTÉ. Total : **75 exécutés — 75 réussis — 0 échoué — 0 non testé**.

### A. Build, tests, serveur (5)

| ID | Cas | Attendu | Obtenu | Statut | Preuve |
|---|---|---|---|---|---|
| A1 | `npm ci` | Installation reproductible, exit 0 | exit 0 ; 8 vuln. signalées (voir § 5) | RÉUSSI | sortie terminal |
| A2 | `npm run typecheck` | 0 erreur TS strict | 0 erreur | RÉUSSI | sortie terminal |
| A3 | `npm test` | Tests Vitest verts | 3 fichiers, 20/20 tests (theme 6, content 9, whatsapp 5) | RÉUSSI | sortie Vitest |
| A4 | `npm run build` | Build Vite vert | 154 modules, 5,24 s, assets générés (§ 2) | RÉUSSI | sortie Vite + `ls dist/assets` |
| A5 | `npm run preview` | Build servi en HTTP 200 | 200 sur 5 routes + 2 assets + favicon, bons `Content-Type` | RÉUSSI | `curl -w` |

### B. Accueil (5)

| ID | Cas | Attendu | Obtenu | Statut | Preuve |
|---|---|---|---|---|---|
| B1 | 6 sections + footer dans l’ordre | header → hero+réassurance → collection → boutique → avis → FAQ → footer | exactement cet ordre (tops 0 / 81 / 817 / 916 / 4627 / 5486 / 6318 / 6993 px) | RÉUSSI | DOM live `#root header, section, footer` |
| B2 | Navigation par ancres (desktop + deep link) | Ancres fluides sous header collant | 4/4 liens → hash correct, section à 88 px ; `/#avis` → 88 px | RÉUSSI | clic réel `click_at_xy` + `getBoundingClientRect` |
| B3 | Messages console | Aucun error/warn/uncaught/rejection | `__qa_errors = []` sur les 5 routes et après interactions | RÉUSSI | hooks `console.*` + `error` + `unhandledrejection` |
| B4 | Requêtes en échec hors tuiles OSM | Aucune | 0 ressource locale ≥ 400 ; 0 `resErrors` ; externes = seules `a|b|c.tile.openstreetmap.org` | RÉUSSI | `performance.getEntriesByType('resource')` |
| B5 | Remise en haut de page à la navigation | `scrollY = 0` en arrivant sur une autre route | `/cgv` → 0 ; retour `/` → 0 | RÉUSSI | clic footer puis bouton retour + `scrollY` |

### C. Catalogue (11)

| ID | Cas | Attendu | Obtenu | Statut | Preuve |
|---|---|---|---|---|---|
| C1 | 15 produits | 15 `article[data-product-id]` | 15, ids et noms conformes à la spec | RÉUSSI | extraction DOM (`catalog.json` de travail) |
| C2 | Répartition 5 homme / 6 femme / 4 enfant | 5/6/4 | 5/6/4 (ids listés) | RÉUSSI | extraction DOM + filtres live |
| C3 | Filtres Tous/Homme/Femme/Enfant | 15 / 5 / 6 / 4 cartes | 15 / 5 / 6 / 4 | RÉUSSI | clics live + comptage `article` |
| C4 | Compteur `aria-live` | Texte exact et à jour | « 15 modèles », « 5 modèles sur 15 », « 6 modèles sur 15 », « 4 modèles sur 15 » | RÉUSSI | `[aria-live]` live |
| C5 | Nom + prix FCFA formaté (×15) | Nom et entier FCFA de la spec | 15/15 conformes (28 000 … 13 000 FCFA) | RÉUSSI | extraction DOM |
| C6 | Coloris affiché (×15) | Pastille + libellé | 15/15 (Cognac, Écru, Camel, Brun nuit, Terre cuite, Sable, Noir, Rose poudré, Corail, Ivoire, Taupe, Bleu ciel, Jaune soleil, Noir, Vert prairie) | RÉUSSI | extraction DOM |
| C7 | Pointures affichées (×15) | Plages de la catégorie | 15/15 (39–46, 35–42, 24–38 selon produit) | RÉUSSI | extraction DOM |
| C8 | Pointures en rupture non cliquables | Désactivées, barrées, grisées ; clic sans effet | 43 / 44-45 / 38 / 36 / 24-34 `disabled`, `line-through`, `rgb(92,82,70)`, `not-allowed` ; clic 43 → lien inchangé | RÉUSSI | `disabled`, `getComputedStyle`, avant/après href |
| C9 | Badge `Rupture` + état rupture totale | Badge sur Sandale Plage, CTA remplacé | badge `RUPTURE`, 11 pointures désactivées, texte « Réassort prochainement », 0 lien | RÉUSSI | extraction carte `sandale-enfant-plage` |
| C10 | Clic pointure → lien WhatsApp | `wa.me/2250700000000?text=…` avec modèle + pointure, `_blank`, `noopener noreferrer` | 42 puis 44 : modèle « Derby Abidjan », pointure 42 puis 44, coloris Cognac ; attributs présents | RÉUSSI | `a[href]` décodé |
| C11 | Illustration SVG visible et non vide (×15) | Rendu non vide, coloré, nommé | 15/15 : 270×183 px, 7–15 `path`, 1 258–2 919 car., `role="img"` + `aria-label` + `<title>` | RÉUSSI | `getBoundingClientRect` + inspection SVG |

### D. Boutique (8)

| ID | Cas | Attendu | Obtenu | Statut | Preuve |
|---|---|---|---|---|---|
| D1 | Conteneur Leaflet | `.leaflet-container` rendu | 605×458 px desktop | RÉUSSI | `getBoundingClientRect` |
| D2 | Tuiles OSM | Tuiles chargées | 12/12 `complete` + `naturalWidth=256` | RÉUSSI | `img.leaflet-tile` |
| D3 | Marqueur | Présent sur le point | `.soleya-marker` (SVG 32×40) | RÉUSSI | DOM live |
| D4 | Contrôles zoom | Présents et fonctionnels | `+`/`−` 44×44 ; z15 → z16 (tuiles `16/…`) au clavier et visuellement | RÉUSSI | clic + Entrée + src des tuiles |
| D5 | Attribution OSM | « © OpenStreetMap contributors » visible | « Leaflet \| © OpenStreetMap contributors » ; lien copyright `_blank` `noopener noreferrer` | RÉUSSI | DOM live |
| D6 | Popup marqueur | Texte boutique au clic | « Soleya / Angré 8e Tranche, Rue L112, Cocody » | RÉUSSI | clic marqueur + `.leaflet-popup` |
| D7 | Coordonnées et liens | Adresse, horaires, `tel:`, WhatsApp, e-mail, itinéraire OSM | tous présents et corrects (itinéraire `directions?to=5.3985%2C-3.9780`) | RÉUSSI | extraction DOM |
| D8 | Repli texte tuiles bloquées | Bloc lisible avec adresse + itinéraire | `[data-testid="map-fallback"]` 605×458, adresse complète, itinéraire, pas de débordement ; carte restaurée après déblocage | RÉUSSI | `Network.setBlockedURLs` + capture + retour à 12 tuiles |

### E. Avis (4)

| ID | Cas | Attendu | Obtenu | Statut | Preuve |
|---|---|---|---|---|---|
| E1 | 6 témoignages | 6 cartes | 6 cartes dans la grille | RÉUSSI | extraction DOM |
| E2 | Étoiles | 5 étoiles, N pleines, nom accessible | 5 SVG/carte ; `aria-label` « Note : 5 sur 5 » ×4, « Note : 4 sur 5 » ×2 | RÉUSSI | extraction DOM |
| E3 | Nom, quartier, produit, date, texte | Conformes à la spec | 6/6 conformes | RÉUSSI | extraction DOM |
| E4 | Moyenne affichée | Cohérente avec les notes | « 4,7 / 5 · 6 avis clients » (28/6 = 4,67) | RÉUSSI | texte live |

### F. FAQ (4)

| ID | Cas | Attendu | Obtenu | Statut | Preuve |
|---|---|---|---|---|---|
| F1 | ≥ 4 questions | 5 questions | 5 boutons d’accordéon | RÉUSSI | DOM live |
| F2 | Réponses lisibles | Panneaux liés et complets | 5 panneaux `aria-controls` avec les 5 réponses de la spec | RÉUSSI | extraction panneaux |
| F3 | Ouverture/fermeture au clic | Un seul panneau ouvert | clic q2 → q2 ouvert/q1 fermé ; q3 → q3 seul ; q1 → q1 seul | RÉUSSI | `aria-expanded` après clics |
| F4 | Clavier (Entrée, Espace) | Bascule l’état, focus visible | Entrée sur q3 → q3 ouvert ; Espace sur q5 → q5 ouvert puis fermé ; outline 2 px | RÉUSSI | `Input.dispatchKeyEvent` + `aria-expanded` |

### G. Pages légales (9)

| ID | Cas | Attendu | Obtenu | Statut | Preuve |
|---|---|---|---|---|---|
| G1 | `/mentions-legales` via footer | Navigation SPA + rendu | URL `/mentions-legales`, `h1` « Mentions légales » | RÉUSSI | clic réel |
| G2 | `/confidentialite` via footer | Navigation SPA + rendu | URL et `h1` corrects | RÉUSSI | liens footer |
| G3 | `/cgv` via footer | Navigation SPA + rendu | URL `/cgv`, `h1` « Conditions générales de vente » | RÉUSSI | clic réel footer → `/cgv` |
| G4 | Accès direct (rechargement) ×3 | HTTP 200 et rendu complet | 200 + `h1` + contenu sur les 3 | RÉUSSI | `goto_url` direct + `curl` |
| G5 | Bouton retour visible | Bouton plein accent, 44 px | 2 boutons « Retour à l’accueil » par page, 44 px, `rgb(180,69,31)` / blanc | RÉUSSI | DOM + styles calculés |
| G6 | Bouton retour fonctionnel | Retour à `/` en haut | `/` et `scrollY = 0` | RÉUSSI | clic réel |
| G7 | Contenu complet | Mentions 5 sections / confidentialité 7 / CGV 9 articles | 5 / 7 / 9, texte intégral de la spec présent | RÉUSSI | extraction texte intégral |
| G8 | Mention juriste | Présente sur les 3 | « Modèle fourni à titre indicatif — à faire valider par un juriste avant mise en production. » | RÉUSSI | `innerText.includes` |
| G9 | Titres de document | Un titre pertinent par page | 3 titres distincts et corrects | RÉUSSI | `document.title` |

### H. Responsive (8)

| ID | Cas | Attendu | Obtenu | Statut | Preuve |
|---|---|---|---|---|---|
| H1 | 375×812 sans débordement (5 routes) | `scrollWidth === clientWidth` | 375/375 partout | RÉUSSI | audit DOM |
| H2 | 768×1024 sans débordement (5 routes) | idem | 768/768 partout | RÉUSSI | audit DOM |
| H3 | 1440×900 sans débordement (5 routes) | idem | 1440/1440 ou 1425/1425 partout | RÉUSSI | audit DOM |
| H4 | Aucun élément hors viewport | Aucun (hors pan Leaflet) | 0 élément `left < -1` ou `right > cw+1` | RÉUSSI | audit `getBoundingClientRect` |
| H5 | Aucun texte tronqué/chevauchement | Aucun texte utile tronqué | 0 ; seuls skip-link `sr-only` et filigrane décoratif (§ 5) | RÉUSSI | `scrollWidth > clientWidth` + captures |
| H6 | Cibles tactiles ≥ 44 px | Contrôles de l’app ≥ 44 px | 100 % des contrôles app ≥ 44 px (44×44 mesurés, filtres 71–93×44) ; exceptions tierces § 5 | RÉUSSI | audit de tous les éléments interactifs |
| H7 | Nav mobile utilisable | Menu burger opérationnel, fermeture au clic | 4 ancres + CTA, fermeture au clic réel et Échap, scroll vers section à 88 px | RÉUSSI | clics réels + `aria-expanded` |
| H8 | Grilles adaptatives | 1 / 2 / 3 colonnes | 343 px / 2×340,5 px / 3×352 px | RÉUSSI | `gridTemplateColumns` |

### I. Clavier & accessibilité (9)

| ID | Cas | Attendu | Obtenu | Statut | Preuve |
|---|---|---|---|---|---|
| I1 | Ordre de tabulation | Logique, suit la lecture | 14 arrêts : skip → logo → Collection → La boutique → Avis → FAQ → Appeler → Voir la collection → Commander… → 4 filtres → pointure 39 | RÉUSSI | 14 × Tab + `activeElement` |
| I2 | Focus visible | Anneau/outline visible | outline accent 2 px (skip-link, filtres, nav, footer) + `box-shadow` anneau accent | RÉUSSI | `getComputedStyle` (focus réel et forcé) |
| I3 | Skip-link | Caché puis visible au focus, mène au contenu | 1×1 au repos → 136×44 à (16,16) ; Entrée → `#contenu`, scroll 81 px | RÉUSSI | Tab + Entrée + rect |
| I4 | `lang`, `<title>`, meta description | `fr`, titre + description pertinents | `lang="fr"`, « Soleya — Chaussures pour toute la famille à Abidjan », description 24–46 / Angré / WhatsApp | RÉUSSI | `index.html` + DOM |
| I5 | Structure sémantique | 1 `h1`, landmarks, `aria-labelledby` valides | 1 `h1` ; header/nav/main/footer = 1 chacun ; 4/4 `aria-labelledby` résolus ; `main#contenu` | RÉUSSI | audit DOM |
| I6 | SVG illustratifs nommés | `role="img"` + nom accessible | 16/16 `role="img"` nommés ; 63 `aria-hidden` ; 0 SVG sans nom non masqué | RÉUSSI | audit DOM |
| I7 | Contrastes | AA sur les couples principaux | `auditTheme` 0 échec (6 tests verts) ; recalcul Python 22 couples / 0 échec | RÉUSSI | sortie Vitest + script `contrast_qa.py` |
| I8 | `prefers-reduced-motion` | Défilement instantané | `scroll-behavior: auto` sous émulation reduce (transitions non neutralisées, § 5) | RÉUSSI | `Emulation.setEmulatedMedia` |
| I9 | Liens externes | `_blank` accompagné de `noopener noreferrer` | wa.me, copyright OSM, itinéraire OSM : `rel="noopener noreferrer"` | RÉUSSI | extraction liens |

### J. Qualité visuelle (4)

| ID | Cas | Attendu | Obtenu | Statut | Preuve |
|---|---|---|---|---|---|
| J1 | Captures desktop 1440×900 | Chaque section + 3 pages légales | 10 captures (hero, collection, cartes, boutique, avis, FAQ, footer, mentions, confidentialité, CGV) | RÉUSSI | `docs/rapports/assets/qa-vitrine/01–10…` |
| J2 | Captures mobile 375×812 + tablette | Chaque section + pages légales | 11 captures mobile (@2x) + 1 tablette 768 → 22 PNG au total | RÉUSSI | `docs/rapports/assets/qa-vitrine/11–22…` |
| J3 | Jugement de finition | Aucun aspect « brouillon » | Alignements, hiérarchie, illustrations et espacements cohérents ; voir § 5 pour les broutilles | RÉUSSI | inspection visuelle des 22 captures |
| J4 | États hover/focus | Définis et visibles | Règles `:hover` compilées présentes (nav, CTA, filtres, cartes, puces) ; focus-visible vérifié en live ; hover non capturable par CDP (limite de méthode § 6) | RÉUSSI | CSS `dist` + inspection des classes + focus live |

### K. Réseau, bundle, secrets (6)

| ID | Cas | Attendu | Obtenu | Statut | Preuve |
|---|---|---|---|---|---|
| K1 | Taille des assets | Rapportée | JS 400,02 kB (gzip 122,74 kB ; 122 351 o via `gzip -c`) ; CSS 47,21 kB (gzip 13,04 kB ; 12 817 o) ; polices 36,44 + 45,55 kB ; total 533 Ko | RÉUSSI | sortie build + `du`/`gzip` |
| K2 | Aucune dépendance CDN | Hors tuiles OSM | HTML = 1 JS + 1 CSS locaux ; aucune balise externe ; seules URL tierces du bundle = `wa.me`, liens OSM/Leaflet, namespaces W3C (non chargés) | RÉUSSI | `dist/index.html`, grep bundle |
| K3 | Requêtes externes au runtime | Tuiles OSM uniquement | hôtes externes = `a/b/c.tile.openstreetmap.org` ; 0 autre | RÉUSSI | `performance` entrées ressources |
| K4 | Aucune clé secrète | Aucun secret dans le bundle | grep `api_key/secret/token/bearer` → 4× `__SECRET_INTERNALS…` (React), 1× `tokens` (thème DS), 2× `password` (type d’input React) : rien de sensible ; aucun `.env` suivi | RÉUSSI | grep + contextes |
| K5 | Pas de traceur ni stockage | 0 cookie, 0 analytics, 0 SW | cookie `""`, localStorage 0, sessionStorage 0, pas de SW, aucun mot-clé analytics/traceur dans le bundle | RÉUSSI | audit runtime + grep |
| K6 | Polices auto-hébergées | Aucun appel Google Fonts | 2 woff2 locaux, `@font-face` dans le CSS, aucune URL externe dans le CSS (hors data: et polices locales) | RÉUSSI | grep CSS |

### L. Route inconnue (2)

| ID | Cas | Attendu | Obtenu | Statut | Preuve |
|---|---|---|---|---|---|
| L1 | `/nimportequoi` | Accueil ou page introuvable avec retour | Redirection vers `/` (URL finale `/`), accueil complet rendu | RÉUSSI | `goto_url` + `location.pathname` |
| L2 | Pas d’écran vide ni d’erreur | Contenu présent, console propre | `innerText` long, `h1` hero présent, `errors = []` | RÉUSSI | DOM + hooks |

**Total matrice : 75 cas — 75 RÉUSSI — 0 ÉCHOUÉ.**

---

## 5. Observations non bloquantes (mineures / hors périmètre QA)

1. **CTA d’en-tête « Appeler » vs spec § 3.1** : la spec mentionne un bouton « Commander » (`wa.me` générique), la carte figée `t_481c0153` impose « Appeler » ; l’implémentation suit la carte. Deux CTA WhatsApp restent présents (hero, fiches). Divergence documentaire à trancher, sans impact fonctionnel.
2. **`tel:` masqué** : `href="tel:+225****0000"` (chaîne littérale de la spec `phoneE164`). Non composable en l’état ; à remplacer par le vrai numéro avant production (déjà en limites connues de la spec/revue).
3. **`<meta name="theme-color" content="#F6F1E7">`** dans `index.html` : hex hors `theme.ts`/`site.ts` (duplique `background`). Cosmétique, invisible, non bloquant.
4. **Marqueur Leaflet** : `role="button" tabindex="0"` sans nom accessible (divIcon tiers), cible 32×40 px (< 44). Information redondante en texte (adresse + itinéraire). A11y mineure, non bloquante.
5. **Liens d’attribution OSM** : hauteur 12 px (contrôle tiers Leaflet). Cible tactile sous 44 px, non bloquant.
6. **`prefers-reduced-motion`** : neutralise le défilement fluide mais pas les micro-transitions de couleur (150 ms). Cosmétique.
7. **Filtres à 375 px** : passage sur 2 lignes (Tous / Homme / Femme puis Enfant). Lisible, sans débordement. Cosmétique.
8. **Dépendances** : `npm ci` signale 8 vulnérabilités, `npm audit --omit=dev` 2 (1 moderate, 1 high `react-router` ReDoS GHSA-x8j4-g9rr-8j87). Hors périmètre QA — signalé à la carte `secu` (t_b1882583).
9. **Skip-link** : amène le hash à `#contenu` et défile, mais le focus reste sur le lien (pas de `tabindex="-1"` sur `main`). Améliorable, non bloquant.
10. **Emoji 🐴 dans `document.title`** : observé uniquement via le harnais navigateur headless ; absent du HTML servi (`curl`) et du bundle. Bruit du harnais, déjà noté par la revue, pas un défaut de l’app.
11. **Avis « hover »** : les règles CSS `:hover` sont bien compilées (12 sélecteurs `hover:` + Leaflet), le focus-visible a été vérifié en live ; le survol réel n’a pas pu être capturé (timeouts `Input.dispatchMouseEvent` et `CSS.forcePseudoState` du harnais). Limite de méthode, pas un échec produit.

---

## 6. Captures (non committées)

Dossier : `docs/rapports/assets/qa-vitrine/` — 22 PNG, 6,8 Mo (375×812 capturé en 750×1624 @2x).

- **Desktop 1440×900** : `01-hero-desktop.png`, `02-collection-desktop.png`, `03-collection-cartes-desktop.png`, `04-boutique-desktop.png`, `05-avis-desktop.png`, `06-faq-desktop.png`, `07-footer-desktop.png`, `08-mentions-legales-desktop.png`, `09-confidentialite-desktop.png`, `10-cgv-desktop.png`
- **Mobile 375×812 @2x** : `11-hero-mobile.png`, `12-menu-mobile.png`, `13-collection-mobile.png`, `14-collection-carte-mobile.png`, `15-boutique-mobile.png`, `16-avis-mobile.png`, `17-faq-mobile.png`, `18-footer-mobile.png`, `19-mentions-legales-mobile.png`, `20-confidentialite-mobile.png`, `21-cgv-mobile.png`
- **Tablette 768×1024** : `22-collection-tablette-768.png`

Jugement de finition (inspection visuelle directe) : direction « retail éditorial chaleureux » tenue (papier crème, encre, terre cuite, serif Fraunces) ; hero équilibré avec carte « Pièce phare » et chip « Essayage à Cocody » ; grille catalogue à hauteurs de cartes égales, numérotation décorative discrète, pastilles de pointures homogènes (rupture lisible) ; avis en grille régulière avec initiales et étoiles alignées ; FAQ en deux colonnes propre ; footer en trois colonnes net ; pages légales centrées avec encart « À noter » et retour accent. Aucun chevauchement, aucune troncature, aucun alignement bancal ni aspect brouillon. Les seuls points visuels notables sont les broutilles du § 5 (filtres sur deux lignes en 375, marqueur Leaflet).

---

## 7. Limites de cette QA

- Pas d’audit de sécurité approfondi (dépendances, CSP, en-têtes) : carte `secu` `t_b1882583`.
- Pas de test de l’URL en ligne ni des en-têtes Vercel : carte `devops` (après `secu`).
- Pas de test sur appareils physiques (iOS/Android) : émulation Chromium uniquement.
- Le survol réel n’a pas pu être capturé par le harnais (§ 5, point 11) ; les états `:hover` sont vérifiés par leurs règles CSS et les classes, pas par capture.
- Contenu, identifiants légaux et coordonnées fictifs (limites connues de la spec) : `tel:` masqué et textes légaux à valider par un juriste avant production.
- Processus `vite preview` arrêté en fin de tâche (port 4173 libéré).
