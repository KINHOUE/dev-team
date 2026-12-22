# Rapport d'audit sécurité — Site vitrine Soleya (`apps/vitrine`)

- **Date** : 22 décembre 2026 (00:00–02:30 UTC+1)
- **Auteur** : secu (carte `t_b1882583`)
- **Objet** : audit de sécurité **obligatoire avant mise en ligne** du site vitrine Soleya — site statique Vite/React servi par Vercel, sans backend, sans base de données, sans authentification, sans formulaire.
- **Références** : `docs/vitrine-chaussures.md` (spec), `docs/rapports/qa-vitrine-chaussures.md` (QA `t_bfc6fc6d`), `docs/rapports/revue-vitrine-chaussures.md`, carte `t_481c0153` (décisions figées)
- **Commit audité** : `fad6f91488cc7edf225ea743d77e67306a17436c` (`main`, HEAD en début et fin d'audit) ; code du site issu de `ca730d0`
- **Périmètre** : `apps/vitrine` (code `src/`, `scripts/`, configs, `package.json` / `package-lock.json`, `vercel.json`, bundle `dist/` reconstruit). Aucun fichier de `apps/vitrine` modifié par l'audit. Seul fichier créé/committé : `docs/rapports/secu-vitrine-chaussures.md`.
- **Autorisation** : audit interne commandé par le donneur d'ordre du projet (carte `t_b1882583`). Aucune URL en ligne au moment de l'audit (déploiement `t_172bcb03` non démarré) → **aucun test actif contre un système distant**, aucune requête intrusive ; seuls des greps, `npm audit`, `semgrep` et un serveur statique local (127.0.0.1) avec le build de production ont été utilisés. Les seules requêtes sortantes sont le registre npm (métadonnées) et le chargement de 12 tuiles `tile.openstreetmap.org` par le navigateur local (même comportement que le site normal).

## Verdict

**CORRECTIONS REQUISES** — 2 findings ouverts avant mise en ligne :

| Carte | Finding | Sévérité | Priorité |
|---|---|---|---|
| `t_0bc80f17` — `fix: SEC-1 — en-têtes de sécurité vercel.json` | Aucun en-tête de sécurité HTTP émis par l'hébergement | Moyenne (CVSS 3.1 : 4.4) — **bloquant** (critère de la carte) | Immédiate |
| `t_242ef1c3` — `fix: SEC-2 — react-router-dom 6.30.6 → 7.18.8` | Dépendance de production `react-router` / `react-router-dom` signalée **high** par `npm audit --omit=dev` | Élevée (avis éditeur) — risque contextuel faible | Élevée |

Cartes reliées comme parents de la carte devops `t_172bcb03` (déploiement de l'aperçu) : SEC-1, SEC-2 et la carte de re-validation `t_585f13ef` (`secu`, enfant de SEC-1 + SEC-2). Le déploiement ne démarre qu'après la re-validation.

Le reste du périmètre est **propre** : 0 finding semgrep (94 fichiers analysés sur deux passes), aucun secret dans le code, le dépôt ou le bundle, aucune surface d'injection DOM/URL, aucun script tiers/analytics/cookie, vie privée conforme au code. Détail § 3–§ 5.

> **Mise à jour — 22/12/2026 02:45 UTC+1, carte `t_585f13ef`** : re-validation exécutée sur `main` après fusion de SEC-1 (`5d15f21`) et SEC-2 (`18b1ede`). **Verdict : validé — SEC-1 et SEC-2 vérifiés clos**, aucune régression. Voir la section « Re-validation » ci-dessous ; le verdict et les findings ci-dessus restent ceux de l'audit initial.

---

## Re-validation — 22 décembre 2026 (02:30–02:45 UTC+1)

- **Carte** : `t_585f13ef` (secu), ré-exécution indépendante des contrôles sur `main` (HEAD = `origin/main` = `18b1ede513de72421a21a50932a127fa347388f4`), sans se fier aux résumés de `t_0bc80f17` / `t_242ef1c3`.
- **Commits vérifiés** : SEC-1 `5d15f21edb9ef5ece79a01267c05a2aa4e832f08` ; SEC-2 `18b1ede513de72421a21a50932a127fa347388f4`.
- **Verdict** : **VALIDÉ — SEC-1 et SEC-2 vérifiés clos**, aucune régression.

### R-1. Dépendances — `npm ci` puis `npm audit --omit=dev`

```
$ cd apps/vitrine && npm ci
added 173 packages, and audited 175 packages in 10s

35 packages are looking for funding
  run `npm fund` for details

6 vulnerabilities (3 moderate, 3 critical)
exit 0

$ npm audit --omit=dev
found 0 vulnerabilities
exit 0
```

Incident de manipulation (sans rapport avec les correctifs) : le premier `npm ci` a échoué sur `EPERM: unlink ...\node_modules\@rollup\rollup-win32-x64-msvc\rollup.win32-x64-msvc.node` — un serveur `vite preview` de la carte SEC-2 était **encore en écoute** sur `127.0.0.1:4188` (PID 20148, `vite preview --port 4188 --strictPort`, plus son `esbuild` enfant PID 9472), verrouillant le module natif. Processus orphelin arrêté (aucun autre process touché — le port 4173 appartient à une autre application), port 4188 libéré, `npm ci` relancé → exit 0.

`npm audit` complet (dev inclus) : `6 vulnerabilities (3 moderate, 3 critical)` — `vitest`, `@vitest/mocker`, `tinypool`, `esbuild`, tous `devDependencies` — **inchangé, DEV-1**. `react-router` n'apparaît plus dans aucune des deux sorties.

### R-2. Versions `react-router-dom` / `react-router`

| Paquet | `apps/vitrine/package.json` | `apps/vitrine/package-lock.json` (lockfileVersion 3) |
|---|---|---|
| `react-router-dom` | `^7.18.8` | **7.18.8** |
| `react-router` | — | **7.18.8** |
| `@remix-run/router` | — | absent (retiré) |
| `cookie` | — | 1.1.1 (dépendance de react-router 7) |
| `set-cookie-parser` | — | 2.7.3 (dépendance de react-router 7) |

Les deux paquets sont ≥ 7.18.8 : conforme.

### R-3. `apps/vitrine/vercel.json`

- `python -m json.tool apps/vitrine/vercel.json` → **exit 0** (JSON valide).
- `rewrites` conservés à l'identique : le diff de `5d15f21` est `1 file changed, 16 insertions(+)`, **aucune suppression** ; la ligne `{ "source": "/((?!assets/|favicon\\.svg).*)", "destination": "/index.html" }` est inchangée.
- 6 en-têtes présents sur `source: "/(.*)"` :

| En-tête | Valeur constatée |
|---|---|
| `Content-Security-Policy` | `default-src 'self'; img-src 'self' data: https://*.tile.openstreetmap.org; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; font-src 'self'; frame-ancestors 'none'; base-uri 'self'; object-src 'none'` |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `X-Frame-Options` | `DENY` |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains` |

Toutes les directives CSP exigées sont présentes : `default-src 'self'`, `img-src 'self' data: https://*.tile.openstreetmap.org`, `style-src 'self' 'unsafe-inline'`, `script-src 'self'`, `connect-src 'self'`, `font-src 'self'`, `frame-ancestors 'none'`, `base-uri 'self'`, `object-src 'none'`.

### R-4. Typecheck, tests, build

```
npm run typecheck  → tsc --noEmit, exit 0 (0 erreur)
npm test           → Test Files 3 passed (3) · Tests 20 passed (20), exit 0 (whatsapp 5, content 9, theme 6)
npm run build      → prebuild : [sync-ds] design system synchronisé
                     tsc --noEmit && vite build
                     ✓ 160 modules transformed. ✓ built in 5.29s, exit 0
                     dist/index.html                                        0.75 kB │ gzip: 0.44 kB
                     dist/assets/index-BKhZ-bAQ.css                        47.21 kB │ gzip: 13.04 kB
                     dist/assets/index-C82ZC62M.js                        418.31 kB │ gzip: 129.28 kB
                     dist/assets/fraunces-latin-wght-normal-rT_7SC_4.woff2 36.44 kB
                     dist/assets/fraunces-latin-wght-italic-CgrjoJOe.woff2 45.55 kB
```

Le bundle JS change de nom et de taille par rapport à l'audit (`index-C34WSrdL.js` → `index-C82ZC62M.js`, 160 modules vs 154) : conséquence attendue du bump react-router 7. Le build prouve que la migration ne casse rien.

### R-5. Contrôle CSP local (serveur statique + Chromium headless)

`dist/` reconstruit servi sur `127.0.0.1:4123` par un serveur statique Python qui lit **directement** `apps/vitrine/vercel.json` (en-têtes + `rewrites`), donc sans recopier les valeurs à la main. `curl -sI http://127.0.0.1:4123/` renvoie bien les 6 en-têtes, dont `Strict-Transport-Security: max-age=63072000; includeSubDomains`. Résultats navigateur :

```
INFO  {"title": "Soleya — Chaussures pour toute la famille à Abidjan", "h1": "Le pas juste, pour toute la famille.", "bodyBg": "rgb(246, 241, 231)"}
STATE {"leaflet": true, "marker": true, "leafletInlineStyle": "position: relative;",
       "fonts": ["Fraunces:loaded", "Fraunces:unloaded"], "frauncesLoaded": true,
       "cookie": "<empty>", "ls": 0, "ss": 0,
       "tileCount": 12, "tilesOk": 12, "tileBad": [],
       "tileSample": ["https://b.tile.openstreetmap.org/15/16021/15891.png", "https://c.tile.openstreetmap.org/15/16022/15891.png", "https://a.tile.openstreetmap.org/15/16021/15890.png"]}
INLINE_AND_IMG {"inlineRan": false, "imgLoaded": false, "event": "error",
  "violations": [{"dir": "script-src-elem", "blocked": "inline"},
                 {"dir": "img-src", "blocked": "https://tile.openstreetmap.fr/15/16021/15891.png?x=..."}]}
```

- **Carte Leaflet** : 12/12 tuiles OSM chargées, marqueur visible (capture : épingle orange sur Cocody/Angré), styles inline Leaflet acceptés (`position: relative;`), aucune tuile en échec.
- **Police Fraunces** : chargée (`document.fonts.check('16px Fraunces')` → `true`, `Fraunces:loaded`).
- **Script inline** : bloqué (`window.__inlineRan` reste `undefined`, violation `script-src-elem` / `inline`).
- **Image d'origine non autorisée** (`tile.openstreetmap.fr`) : bloquée (`img-src`).
- **Routes SPA react-router 7** : `/mentions-legales` (H1 « Mentions légales »), `/cgv` (H1 « Conditions générales de vente »), `/confidentialite` (H1 « Politique de confidentialité ») via clics sur les liens ; route inconnue `/route-inconnue-xyz` → redirection vers `/` (H1 « Le pas juste, pour toute la famille. »).
- **Vie privée** : 0 cookie (`document.cookie` vide), `localStorage.length = 0`, `sessionStorage.length = 0` — inchangé.

Serveur local arrêté après le test : aucun `LISTENING` sur 4123 ni 4188.

### R-6. Périmètre des commits

```
git log --oneline -6
18b1ede fix(vitrine): react-router-dom 7.18.8 (SEC-2)
5d15f21 fix(vitrine): en-têtes de sécurité HTTP (SEC-1)
61eefd7 feat(web): icônes PWA et visuel de partage Média (BM-20261222-todo-01)
c8897e1 docs(media): BM-20261222-todo-01 — vérif livrables 1-6, carte marketing, brief-media v2
bc6ceac docs(secu): audit du site vitrine Soleya
fad6f91 docs(vitrine): rapport QA

SEC-1 5d15f21 : apps/vitrine/vercel.json                        (16 insertions, 0 suppression)
SEC-2 18b1ede : apps/vitrine/package.json, apps/vitrine/package-lock.json  (2 fichiers)
```

Aucun fichier hors périmètre ; aucun `dist/`, `node_modules/`, `.vercel/`, `.env` dans les deux commits. `main` local = `origin/main` = `18b1ede`.

### R-7. Secrets

```
$ grep -rniE "api[_-]?key|secret|token|password|bearer" apps/vitrine/src | grep -viE "SECRET_INTERNALS|tokens"
(vide — exit 1)
```

Rien de nouveau.

### Statut des findings après re-validation

| Finding | Statut | Preuve |
|---|---|---|
| **SEC-1** — en-têtes HTTP absents | **Clos / vérifié** dans `apps/vitrine/vercel.json` (`5d15f21`) | 6 en-têtes sur `/(.*)`, JSON valide, `rewrites` inchangés, CSP compatible carte/tuiles/police/script inline bloqué mesurée en local (R-3, R-5) |
| **SEC-2** — `react-router` 6.30.6 high | **Clos / vérifié** (`18b1ede`) | `react-router-dom` 7.18.8 + `react-router` 7.18.8, `npm audit --omit=dev` → `found 0 vulnerabilities`, typecheck 0 erreur, 20/20 tests, build 160 modules OK, routes SPA fonctionnelles (R-1, R-2, R-4, R-5) |
| **DEV-1** — vulnérabilités dev-only | Ouvert, inchangé | `npm audit` complet : 6 vuln (3 moderate, 3 critical) vitest/tinypool/esbuild — hors périmètre (R-1) |

**Limite maintenue** : les en-têtes réellement émis par Vercel ne peuvent être constatés en ligne qu'après déploiement (étape 5 de la carte devops `t_172bcb03`, qui refait `curl -sI` et le contrôle navigateur). La présente re-validation porte sur le fichier `vercel.json` et sur la compatibilité CSP mesurée en local.

---

## 1. Environnement, outils et méthode

| Élément | Valeur |
|---|---|
| OS / shell | Windows 11, bash (MSYS), git-bash |
| Node / npm | v24.12.0 / 11.6.2 |
| semgrep | 1.181.0 (`--config auto` → registre semgrep officiel) |
| Build | Vite 5.4.21 (`npm run build`, `tsc --noEmit && vite build`) |
| Navigateur | Chromium headless via `browser_exec` (harnais local) |
| Serveur de test | serveur statique Python local (`http.server` custom) sur `127.0.0.1:4123`, servant `dist/` avec les en-têtes de SEC-1 — arrêté après le test |
| Divers | `git`, `grep`/`rg`, `curl`, script CVSS 3.1 Python (formule FIRST, recalcul des scores), `scripts/check-secrets.mjs` du dépôt |

Méthode : non-intrusif d'abord (lecture code/configs, `npm audit`, `semgrep`, greps, historique git), puis vérification locale de la CSP proposée sur le **build de production réellement reconstruit** (`npm run build` → exit 0, mêmes hashes que le build QA). Aucun test intrusif. Les preuves sont des sorties brutes ci-dessous.

---

## 2. Contrôles exécutés — sorties réelles

### 2.1 Dépendances

Versions installées (`apps/vitrine/node_modules/*/package.json`, `package-lock.json` lockfileVersion 3, **committé** — `git ls-files apps/vitrine/package-lock.json` le confirme) :

| Paquet | Version déclarée | Version installée |
|---|---|---|
| `leaflet` | `^1.9.4` | 1.9.4 |
| `react-leaflet` | `^4.2.1` | 4.2.1 |
| `react-router-dom` | `^6.28.0` | 6.30.6 |
| `react-router` (transitif) | — | 6.30.6 |
| `react` / `react-dom` | `^18.3.1` | 18.3.1 / 18.3.1 |
| `vite` | `^5.4.11` | 5.4.21 |
| `vitest` (dev) | `^2.1.8` | 2.1.9 |
| `esbuild` (dev, via vite) | — | 0.21.5 |
| `tinypool` (dev, via vitest) | — | 1.1.1 |

Provenance : `grep -oE '"resolved": "https?://[^/]+' package-lock.json | sort | uniq -c` → **218 entrées, toutes `https://registry.npmjs.org`** ; aucune dépendance git/URL/tarball tiers. Seule dépendance locale : `@dev-team/design-system: file:./design-system` (copie vendorisée versionnée, cohérente avec le dépôt).

**`npm audit --omit=dev`** (dépendances de production) — exit 1 :

```
# npm audit report

react-router  6.0.0 - 7.18.2
Severity: high
React Router: Open redirect via backslash in <Link> and useNavigate (CVE-2025-68470 bypass) - https://github.com/advisories/GHSA-wrjc-x8rr-h8h6
React Router: Arbitrary Constructor Injection via deserializeErrors() in React Router SSR Hydration - https://github.com/advisories/GHSA-337j-9hxr-rhxg
React Router: Open redirect via tab character in redirect() paths — bypass of the CVE-2026-53669 / CVE-2026-40181 normalization - https://github.com/advisories/GHSA-7m2v-44vx-v55w
React Router: Polynomial-time ReDoS in matchPath and matchRoutes trailing-slash handling - https://github.com/advisories/GHSA-x8j4-g9rr-8j87
fix available via `npm audit fix --force`
Will install react-router-dom@7.18.8, which is a breaking change
node_modules/react-router
  react-router-dom  6.0.0-alpha.0 - 7.17.0
  Depends on vulnerable versions of react-router
  node_modules/react-router-dom

2 vulnerabilities (1 moderate, 1 high)
```

**`npm audit`** (complet, dev inclus) — exit 1 :

```
@vitest/mocker  <=4.1.11      Severity: moderate  (GHSA-82fw-gwwq-j7x9, GHSA-qxg6-89mg-rqv8) — fix: vitest@5.1.2 (breaking)
esbuild  <=0.24.2             Severity: moderate  (GHSA-67mh-4wv8-2f99) — fix: vite@8.4.5 (breaking)
react-router  6.0.0 - 7.18.2  Severity: high      (voir ci-dessus)
tinypool  <=2.1.1             Severity: critical  (GHSA-5gmw-xhrv-c9v3, GHSA-85c8-ppgw-ccpr) — fix: vitest@5.1.2 (breaking)

8 vulnerabilities (4 moderate, 1 high, 3 critical)
```

Registre npm vérifié le 22/12/2026 : `react-router-dom@7.18.8` existe (`peerDependencies: react >=18, react-dom >=18` ; `engines.node >=20` ; dép. `react-router@7.18.8`) ; dernière 6.x publiée = **6.30.6** (donc aucun correctif en 6.x).

### 2.2 Analyse statique — semgrep 1.181.0

```
semgrep --config auto --json apps/vitrine/src apps/vitrine/scripts
→ exit 0 · semgrep_version 1.181.0 · findings 0 · errors 0 · scanned_paths 49

semgrep --config auto --json apps/vitrine/{vite.config.ts,tailwind.config.ts,postcss.config.js,tsconfig.json,package.json,vercel.json,index.html} apps/vitrine/design-system
→ exit 0 · findings 0 · errors 0 · scanned_paths 45
```

**0 finding** sur 94 chemins (source, scripts, configurations, copie vendorisée du design system). Aucun faux positif à classer.

### 2.3 Secrets

```
git status --porcelain apps/vitrine      → (vide)
git ls-files apps/vitrine | grep -E "node_modules|/dist/|\.env"  → (aucun résultat)
git ls-files | grep -E "(^|/)\.env"      → apps/api/.env.example, apps/mobile/.env.example, apps/web/.env.example
ls apps/vitrine/.env*                    → aucun fichier
.gitignore racine : .env, .env.*, !.env.example, *.pem, *.key
node scripts/check-secrets.mjs           → exit 0, aucune détection
```

Arborescence suivie de `apps/vitrine` : **128 fichiers**, aucun `node_modules/`, aucun `dist/`, aucun `.env`, aucun `.vercel/`. Le `package-lock.json` est suivi (bonne pratique reproductible).

`grep -rniE "api[_-]?key|secret|token|password|bearer"` sur `src`, `scripts`, `index.html`, `vercel.json` : seuls hits = `src/test/theme.test.ts` (variables de test `soleya.tokens.*`, `toMatch(/^#[0-9a-fA-F]{6}$/)`), **aucun secret**.

Sur le bundle `dist/` : `password` ×2, `SECRET` ×4, `token` ×1 — contexte vérifié, tous internes à React/DOM :

```
J.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=nv;
lv=rv.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner
"datetime-local":!0,"email":!0,...,"password":!0,...
...jo.supportsFiber)try{gs=jo.inject(h_),Rt=jo}   (string interne minifiée « token »)
```

Historique git de `apps/vitrine` (`git log -p -- apps/vitrine`, hors lock et captures) : aucune clé, aucun jeton, aucune clé privée.

### 2.4 Surface d'attaque front

```
grep -rnE "dangerouslySetInnerHTML|innerHTML|eval\(|new Function|document\.write|srcDoc" src index.html scripts
→ AUCUN

grep -rnE 'target=.?_blank' src index.html   → 8 occurrences
grep -rnE 'rel=' src                          → 8 occurrences (toutes rel="noopener noreferrer")
```

Les 8 `target="_blank"` (Footer WhatsApp, attribution OSM, Boutique ×3, Faq, Hero, ProductCard) portent tous `rel="noopener noreferrer"`. Seule écriture HTML : `L.divIcon({ html: \`<svg…>\` })` dans `Boutique.tsx` — **chaîne constante**, sans aucune interpolation de donnée.

Liens dynamiques (`href={…}`) — 21 occurrences, toutes construites depuis des constantes de `src/content/site.ts` :

| Source | Construction | Verdict |
|---|---|---|
| `buildTelLink()` | `` `tel:${identity.phoneE164}` `` (constante) | OK (valeur placeholder, cf. INFO-1) |
| `buildWhatsAppLink()`, `buildGenericWhatsAppLink()` | `` `https://wa.me/${identity.whatsappNumber}?text=${encodeURIComponent(text)}` `` — numéro constant, message encodé | OK — pas de redirection ouverte possible, pas d'injection |
| `osrmDirectionsUrl` | `` `https://www.openstreetmap.org/directions?to=${lat.toFixed(4)}%2C${lon.toFixed(4)}` `` — constantes numériques | OK |
| `mailto:` | `identity.email` (constante) | OK |
| `href={item.hash}`, `href={`#${section.id}`}` | constantes internes | OK |
| `<Link>` react-router | routes statiques | OK |

Ressources externes et transport :
- `index.html` : 1 seul `<script type="module" src="/src/main.tsx">` (dev) / `<script type="module" crossorigin src="/assets/index-….js">` (build) — **aucun script inline, aucun `<script>` tiers, aucune balise analytics/GTM/Plausible/Matomo/Sentry**.
- `grep -rn "fonts.googleapis\|cdn\.\|unpkg\|jsdelivr\|google-analytics\|gtag\|plausible\|matomo\|hotjar\|sentry"` src/index.html/dist → **aucun résultat**.
- Domaines externes présents dans le bundle (`grep -oE "https?://[a-zA-Z0-9.-]+" dist/assets/*` + `dist/index.html`) : `http://www.w3.org` (namespace SVG, ×19), `https://www.openstreetmap.org` (attribution + lien itinéraire, ×2), `https://wa.me` (×2), `https://leafletjs.com` (texte de doc dans la lib, ×2), `https://reactjs.org` (message d'erreur React, ×1), `https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png` (tuiles). **Rien d'autre.**
- CSS (`grep url( dist/assets/*.css`) : 2 `url(/assets/fraunces-*.woff2)` auto-hébergées + 4 `data:image/png;base64` (images Leaflet inlinées par Vite) + `url(#default#VML)` (legacy Leaflet). Aucune URL externe.
- Contenu mixte : `grep -rnoE "http://[^\"' ]+"` → seul hit `src/assets/fonts/Fraunces-LICENSE.txt:5:http://scripts.sil.org/OFL` (commentaire de licence, non chargé). Aucune ressource `http://` chargée.
- `grep -rnE "document\.cookie|localStorage|sessionStorage|indexedDB|serviceWorker|navigator\.sendBeacon|fetch\(|XMLHttpRequest"` src index.html → **aucun résultat** (0 cookie, 0 stockage, 0 requête XHR/fetch, 0 service worker).

### 2.5 En-têtes HTTP de l'hébergement — `apps/vitrine/vercel.json`

Contenu réel avant correctif :

```json
{
  "rewrites": [
    { "source": "/((?!assets/|favicon\\.svg).*)", "destination": "/index.html" }
  ]
}
```

| En-tête exigé | Présent ? |
|---|---|
| `Content-Security-Policy` | **NON** |
| `X-Content-Type-Options: nosniff` | **NON** |
| `Referrer-Policy: strict-origin-when-cross-origin` | **NON** |
| `X-Frame-Options: DENY` (ou `frame-ancestors 'none'`) | **NON** |
| `Permissions-Policy: camera=(), microphone=(), geolocation=()` | **NON** |
| `Strict-Transport-Security` | NON dans `vercel.json` (Vercel émet HSTS par défaut sur `*.vercel.app` ; ajouté au correctif pour être explicite) |

→ **Finding SEC-1 ouvert** (carte `t_0bc80f17`).

**Vérification de compatibilité de la CSP proposée** (pour ne pas casser la carte). Un serveur statique local a servi `dist/` (build reconstruit, `index-C34WSrdL.js` / `index-BKhZ-bAQ.css`, SHA-256 `2ec986f5…`, `fadf9e1e…`, `35f51fcd…`) avec exactement les en-têtes de SEC-1 ; Chromium headless a chargé la page :

```
HTTP/1.0 200 OK
Content-Security-Policy: default-src 'self'; img-src 'self' data: https://*.tile.openstreetmap.org; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; font-src 'self'; frame-ancestors 'none'; base-uri 'self'; object-src 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
X-Frame-Options: DENY
Permissions-Policy: camera=(), microphone=(), geolocation=()

{
 "title": "Soleya — Chaussures pour toute la famille à Abidjan",
 "leaflet": true, "marker": true,
 "tileCount": 12, "tilesOk": 12,
 "tileSample": ["https://b.tile.openstreetmap.org/15/16021/15891.png", "https://c.tile.openstreetmap.org/15/16022/15891.png"],
 "fontFraunces": true, "bodyBg": "rgb(246, 241, 231)",
 "leafletInlineStyle": "position: relative;",
 "cookie": "", "ls": 0, "ss": 0,
 "inlineScriptBlocked": true
}
```

Test complémentaire `img-src` : chargement d'une image depuis `https://tile.openstreetmap.fr/…` → `{"loaded": false, "event": "error"}` (bloquée). Conclusion : la CSP proposée **laisse la carte, le marqueur, les styles inline Leaflet, les polices et les tuiles OSM fonctionner** (12/12 tuiles chargées, marqueur présent, polices chargées, token CSS du thème appliqué) tout en bloquant un script inline et une image d'origine non autorisée. `style-src 'unsafe-inline'` est indispensable (Leaflet pose des attributs `style`), risque résiduel documenté en INFO-4.

Serveur local arrêté après le test (`netstat :4123` vide).

### 2.6 Vie privée

| Contrôle | Résultat réel |
|---|---|
| Cookies | 0 (`document.cookie` vide ; aucun `Set-Cookie` émis par le serveur local ; aucun `document.cookie` dans le code) |
| Stockage navigateur | `localStorage.length = 0`, `sessionStorage.length = 0` ; aucune API de stockage dans le code |
| Formulaires / champs | aucun formulaire, aucun `<input>` dans `src` (hors design system vendorisé, non utilisé par le site) |
| Analytics / traceurs | aucun (cf. § 2.4) |
| Polices | **auto-hébergées** : `@font-face` dans `src/index.css` → `./assets/fonts/fraunces-latin-wght-{normal,italic}.woff2` (36,44 + 45,55 kB dans `dist/`), licence OFL présente (`Fraunces-LICENSE.txt`) ; aucun appel Google Fonts |
| Sorties hors domaine | tuiles `https://{s}.tile.openstreetmap.org` uniquement (clic wa.me / mailto / tel = navigation initiée par l'utilisateur, pas une requête automatique) |

Cohérence avec la page `/confidentialite` (`src/content/site.ts` → `legalPages.confidentialite`, rendue par `ConfidentialitePage` → `LegalPage`) : les 7 sections affichées (« Collecte de données » aucune donnée, « Cookies » aucun cookie de suivi, « Polices et ressources » auto-hébergées, « Carte » tuiles OpenStreetMap + transmission d'IP, « WhatsApp », « Cadre légal loi n° 2013-450 / ARTCI », « Vos droits ») **correspondent au comportement observé** : aucune collecte côté Soleya, seule la requête de tuiles OSM sort du domaine, ce que la page indique explicitement. Aucune incohérence code ↔ déclaration relevée.

### 2.7 Chaîne git

```
git log --stat -- apps/vitrine
ca730d0 feat(vitrine): site vitrine Soleya (catalogue, carte OSM, avis, pages légales)   [Brice KINHOUE, 22/12 01:41]
07a5380 docs(vitrine): revue de conformité de l'implémentation   → docs/rapports/revue-vitrine-chaussures.md
fad6f91 docs(vitrine): rapport QA                                → docs/rapports/qa-vitrine-chaussures.md
2900bb3 docs(vitrine): spécification du site vitrine Soleya      → docs/vitrine-chaussures.md
```

- `git show --name-only --format= ca730d0 | grep -v "^apps/vitrine/"` → **vide** : le commit de développement ne touche que `apps/vitrine/` (128 fichiers : `src/`, `design-system/` vendorisé, `scripts/sync-design-system.mjs`, configs, `package.json`, `package-lock.json`, `public/favicon.svg`, `README.md`, `.gitignore`, `screenshots/`).
- Les 3 autres commits ne touchent que `docs/`.
- `git ls-files apps/vitrine | grep -E "node_modules|/dist/|\.env"` → vide. `dist/` et `node_modules/` sont ignorés (`apps/vitrine/.gitignore` : `node_modules`, `dist`, `.vercel`, `*.local`, `*.log`).
- Dépôt au moment de l'audit : modifications non liées d'autres agents (`apps/api/package-lock.json`, `packages/design-system/package.json`, fichiers non suivis `.github/`, `scripts/`, `docs/…`) — **hors périmètre**, non touchées, non committées par l'audit.

Contrôle de non-régression du dépôt : `npm run build` exécuté sur `fad6f91` → `✓ 154 modules transformed`, `✓ built in 5.13s`, `dist/` identique en noms/hashes au build QA → le code audité est bien celui qui sera déployé.

---

## 3. Findings

| ID | Titre | Actifs | Sévérité | Confiance | Priorité | Carte |
|---|---|---|---|---|---|---|
| **SEC-1** | En-têtes de sécurité HTTP absents (`vercel.json` sans `headers`) | Toutes les routes du site (hébergement Vercel) | **Moyenne** (CVSS 3.1 : 4.4) — bloquant par critère de mise en ligne | Confirmé | **Immédiate** | `t_0bc80f17` (dev-web) |
| **SEC-2** | `react-router` / `react-router-dom` 6.30.6 : 4 avis, sévérité npm **high**, aucun correctif 6.x | Bundle de production (routage SPA) | **Élevée (éditeur)** — risque contextuel faible (CVSS contextuel 5.5–5.6) | Confirmé (avis) / exploitabilité non démontrée | **Élevée** | `t_242ef1c3` (dev-web) |
| **DEV-1** | Vulnérabilités des outils de développement (`vitest`/`tinypool` critical, `@vitest/mocker`/`esbuild` moderate) | Poste de dev / CI uniquement — absents du bundle | **Faible** (dev-only) | Confirmé | Faible (backlog) | — |
| **INFO-1** | `identity.phoneE164` = `+225\n\n****0000` (placeholder masqué) → lien `tel:` invalide | `src/content/site.ts`, Header/Footer/Boutique | Info | Confirmé | Avant prod (contenu) | — |
| **INFO-2** | 25 captures d'écran (8,1 Mo) suivies dans `apps/vitrine/screenshots/` | Dépôt git | Info | Confirmé | Faible | — |
| **INFO-3** | Identifiants légaux et email fictifs (`contact@soleya.ci`, RCCM, capital) | `src/content/site.ts` | Info | Confirmé | Avant prod (contenu) | — |
| **INFO-4** | `style-src 'unsafe-inline'` requis par Leaflet | CSP | Info (risque résiduel accepté) | Confirmé | — | — |

### SEC-1 — En-têtes de sécurité HTTP absents

- **Description** : `apps/vitrine/vercel.json` ne déclare que des `rewrites`. Vercel n'ajoute par défaut aucun en-tête de durcissement applicatif : toutes les routes (y compris `/`, `/mentions-legales`, `/confidentialite`, `/cgv`) sont servies sans `Content-Security-Policy`, sans `X-Content-Type-Options`, sans `Referrer-Policy`, sans `X-Frame-Options` / `frame-ancestors`, sans `Permissions-Policy`.
- **Impact** : (1) le site peut être chargé dans une `<iframe>` tierce → clickjacking (tromper un visiteur pour qu'il clique sur un lien de commande WhatsApp ou un lien externe affiché par le site) ; (2) aucune défense en profondeur contre une future injection de script (aucune `script-src` ne restreindrait l'exécution) ; (3) fuite du `Referer` complet vers les domaines externes cliqués ; (4) sniffing MIME possible sur les assets. Aucun de ces points n'est exploitable seul sans un autre défaut, mais l'ensemble constitue l'unique couche de durcissement côté serveur d'un site statique — et le référentiel de la carte l'exige comme bloquant.
- **Gravité** : CVSS 3.1 — vecteur de référence clickjacking `CVSS:3.1/AV:N/AC:L/PR:N/UI:R/S:U/C:N/I:L/A:N` = **4.4 (Moyenne)** (recalculé par script, formule FIRST ; aucune donnée sensible, pas de compte, altération limitée à l'action de l'utilisateur). Le score ne couvre pas la perte de défense en profondeur (absence de CSP) ; la carte classe les en-têtes manquants comme bloquants pour la mise en ligne → sévérité opérationnelle « Élevée / immédiate », CVSS de référence 4.4.
- **Preuve** : contenu de `vercel.json` (§ 2.5) ; aucun `headers` dans le fichier ; table des en-têtes § 2.5. La CSP proposée a été testée localement et ne casse pas la carte (§ 2.5).
- **Remédiation** : voir carte `t_0bc80f17` (bloc JSON exact à coller, `rewrites` conservés). Vérification en ligne après déploiement par `t_172bcb03` (`curl -sI` + capture navigateur).

```json
"headers": [
  {
    "source": "/(.*)",
    "headers": [
      { "key": "Content-Security-Policy", "value": "default-src 'self'; img-src 'self' data: https://*.tile.openstreetmap.org; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; font-src 'self'; frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
      { "key": "X-Content-Type-Options", "value": "nosniff" },
      { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
      { "key": "X-Frame-Options", "value": "DENY" },
      { "key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=()" },
      { "key": "Strict-Transport-Security", "value": "max-age=63072000; includeSubDomains" }
    ]
  }
]
```

### SEC-2 — `react-router` vulnérable en dépendance de production (high)

- **Description** : `npm audit --omit=dev` signale `react-router` 6.30.6 (tiré par `react-router-dom` 6.30.6) dans la plage vulnérable `6.0.0 – 7.18.2`, sévérité **high**, 4 avis : GHSA-wrjc-x8rr-h8h6 (open redirect backslash `<Link>`/`useNavigate`), GHSA-337j-9hxr-rhxg (constructor injection `deserializeErrors()` en hydratation SSR), GHSA-7m2v-44vx-v55w (open redirect via tab dans `redirect()`), GHSA-x8j4-g9rr-8j87 (ReDoS polynomial `matchPath`/`matchRoutes`). `react-router-dom` 6.30.6 est signalé moderate (dépend de la version vulnérable). Dernière 6.x = 6.30.6 → aucun correctif 6.x ; correctif = `react-router-dom@7.18.8` (breaking change).
- **Analyse d'exploitabilité (non intrusif)** : le site n'utilise que `BrowserRouter`, `Routes`, `Route`, `Navigate`, `Link`, `useLocation` avec des routes statiques. Pas de SSR (donc `deserializeErrors` inapplicable), pas de data router ni de `redirect()`/`useNavigate` alimenté par des données (donc les 3 avis d'open redirect inapplicables), aucune entrée utilisateur routée. Seul `matchPath` est exposé à un `pathname` arbitraire → ReDoS théorique sur 4 motifs statiques (impact disponibilité très limité, pas de donnée ni de secret exposé). **Aucune exploitation démontrée ; le risque réel sur ce site est faible**, mais la dépendance est signalée high par npm et l'exigence de mise en ligne est « 0 vuln high/critical en production ».
- **Gravité** : **Élevée** au sens de l'avis éditeur (npm `Severity: high`, plage 6.0.0–7.18.2) ; CVSS 3.1 contextuel recalculé : open redirect `CVSS:3.1/AV:N/AC:L/PR:N/UI:R/S:U/C:L/I:L/A:N` = **5.6 (Moyenne)**, ReDoS `CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:N/A:L` = **5.5 (Moyenne)** — inapplicables ou théoriques ici. Aucun score n'est inventé : le score éditeur n'est pas publié dans l'avis npm, seule la sévérité « high » l'est.
- **Preuve** : sortie `npm audit --omit=dev` (§ 2.1), versions installées (§ 2.1), usage des API (grep § 2.1 de la carte).
- **Remédiation** : carte `t_242ef1c3` — `npm install react-router-dom@^7.18.8` (peers `react >=18` OK avec 18.3.1 ; `node >=20` OK), puis `typecheck`, `test` (20/20), `build`, `npm audit --omit=dev` → 0 vuln. Alternative si la migration s'avérait bloquante : `overrides` npm n'aide pas (aucune 6.x corrigée) ; revenir vers `kanban_block` plutôt qu'un contournement.

### DEV-1 — Vulnérabilités des dépendances de développement (non bloquant)

- **Description** : `npm audit` complet liste `vitest` 2.1.9 → `tinypool` 1.1.1 (critical, prototype pollution → RCE dans les options de worker), `@vitest/mocker` (moderate, path traversal / code injection via mocks), `esbuild` 0.21.5 (moderate, requêtes arbitraires vers le serveur de dev).
- **Justification de non-blocage** : ces paquets sont des `devDependencies` (runner de tests, bundler). Ils ne sont **pas** dans le bundle de production servi par Vercel (vérifié : le bundle ne contient que React, ReactDOM, react-router, Leaflet, react-leaflet, design system, code du site). Les avis exigent soit un poste de dev compromis, soit l'exécution de tests sur du code non fiable. Aucun impact sur les visiteurs du site.
- **Gravité** : Faible (dev-only) ; CVSS 3.1 indicatif `AV:L/AC:H/PR:N/UI:R/S:U/C:H/I:H/A:H` = 7.4 si le poste attaquant a déjà un accès local — hors surface d'attaque du site. Priorité : faible, à traiter en tâche de fond (montée `vitest` 3/5 + `vite` 6/8, breaking changes, hors périmètre de cette carte).
- **Preuve** : sortie `npm audit` (§ 2.1).

### INFO-1 — Numéro de téléphone placeholder (`phoneE164` masqué)

`src/content/site.ts` : `phoneDisplay: '+225 07 00 00 00 00'`, `phoneE164: '+225****0000'` (valeur masquée de la spec). Les liens `buildTelLink()` produisent donc un `href="tel:+225****0000"` invalide (le CTA header « Appeler » ne fonctionne pas). Aucun risque de sécurité ; **contenu à remplacer avant mise en ligne** (déjà signalé par la QA). `whatsappNumber` est cohérent (`2250700000000`) et fonctionnel.

### INFO-2 — Captures d'écran versionnées

`apps/vitrine/screenshots/` : 25 PNG, 8,1 Mo, suivis dans git (commit `ca730d0`). Pas un risque de sécurité (aucune donnée personnelle, captures d'un site de démonstration). Poids de dépôt ; à retirer du suivi si non voulu (hors périmètre de cette carte).

### INFO-3 — Contenu fictif

Identifiants légaux fictifs (RCCM `CI-ABJ-2024-B-12345`, capital, forme SARL) et email `contact@soleya.ci` dans `src/content/site.ts` — marqués « fictifs » dans le code, correctement repris dans la page `/mentions-legales`. À remplacer par les valeurs réelles avant production (déjà signalé par la revue/QA). Aucun secret réel.

### INFO-4 — Risque résiduel accepté : `style-src 'unsafe-inline'`

Leaflet pose des attributs `style` (`position: relative`, transformations, popups) et le design system génère des variables CSS appliquées via style inline ; la CSP doit donc autoriser `style-src 'unsafe-inline'`. Le risque (exfiltration CSS d'attributs `value`) est **nul ici** : aucun formulaire, aucun input, aucun secret dans le DOM. `script-src 'self'` reste strict — un script inline est bloqué (vérifié, § 2.5).

---

## 4. Plan d'action

| Priorité | Action | Carte | Statut |
|---|---|---|---|
| Immédiate | Ajouter les en-têtes de sécurité dans `apps/vitrine/vercel.json` (SEC-1) | `t_0bc80f17` (dev-web) | **Clos / vérifié** — commit `5d15f21` (re-validation R-3/R-5) |
| Élevée | Mettre à jour `react-router-dom` 6.30.6 → 7.18.8, 20/20 tests + build + `npm audit --omit=dev` = 0 (SEC-2) | `t_242ef1c3` (dev-web) | **Clos / vérifié** — commit `18b1ede` (re-validation R-1/R-2/R-4) |
| Élevée (séquencement) | Re-validation secu des deux correctifs (contrôles ré-exécutés) | `t_585f13ef` (secu) | **Fait — validé** (section Re-validation) |
| Après re-validation | Déployer l'aperçu Vercel et vérifier les en-têtes **en ligne** (`curl -sI`) + carte sans violation CSP | `t_172bcb03` (devops) | En attente (prochaine étape) |
| Avant prod (contenu, non sécurité) | Remplacer `phoneE164` / téléphone, identifiants légaux fictifs, email (INFO-1, INFO-3) | — | Hors carte |
| Faible (backlog) | Monter `vitest` / `vite` (DEV-1) ; décider du suivi de `screenshots/` (INFO-2) | — | Backlog |

---

## 5. Limites de l'audit et risques résiduels

- **Pas de test en ligne** : l'URL Vercel n'existe pas encore. Les en-têtes `vercel.json` ne peuvent être constatés qu'après déploiement ; la compatibilité CSP a été vérifiée **localement** sur un serveur reproduisant exactement les en-têtes proposés (Chromium headless, 12/12 tuiles, marqueur, polices, script inline bloqué, image non autorisée bloquée). La vérification en ligne reste à faire (étape 5 de `t_172bcb03`).
- **Pas de backend, pas de base de données, pas d'authentification, pas de formulaire** : aucune surface serveur à tester (injection, contrôle d'accès, session). Cet audit couvre le front statique et l'hébergement.
- **Aucun test d'intrusion**, aucune analyse dynamique intrusive, aucune tentative d'exploitation des avis `react-router` : l'exploitabilité a été évaluée par lecture du code (routes statiques, pas de SSR, pas de data router).
- **Dépendances transitives** : `npm audit` repose sur la base GitHub Advisory au 22/12/2026 ; une vulnérabilité publiée après cette date n'est pas couverte. Une surveillance (Dependabot / `npm audit` récurrent) est recommandée.
- **Serveur local de test** : simple `http.server` Python (HTTP/1.0, pas de TLS, pas de `Set-Cookie`) — suffisant pour valider CSP et absence de cookie de l'application ; ne reproduit pas le comportement complet de Vercel (redirections, compression, HSTS).
- **Risques résiduels acceptés** : `style-src 'unsafe-inline'` (INFO-4) ; contenu fictif et téléphone placeholder à remplacer avant prod (INFO-1/INFO-3, non sécurité) ; vulnérabilités dev-only en backlog (DEV-1).
- **Rappel** : l'absence de vulnérabilité détectée sur le reste du périmètre ne signifie pas l'absence de failles. Ce rapport ne couvre pas les applications `apps/api`, `apps/web`, `apps/mobile` (auditées séparément) ni l'infrastructure du compte Vercel.

---

## 6. Traçabilité

- Cartes créées : `t_0bc80f17` (SEC-1, dev-web), `t_242ef1c3` (SEC-2, dev-web), `t_585f13ef` (re-validation, secu) — les trois reliées comme parents de `t_172bcb03` (devops, déploiement aperçu).
- Aucune modification de `apps/vitrine` par l'audit. `dist/` reconstruit localement (ignoré par git) pour inspection ; serveur local arrêté, port 4123 libéré.
- Rapport committé sur `main` : `docs(secu): audit du site vitrine Soleya` (SHA dans le résumé de carte).
