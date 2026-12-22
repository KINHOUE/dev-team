# Rapport de déploiement — Aperçu public du site vitrine Soleya (`apps/vitrine`)

- **Date** : 22 décembre 2026 (02:44–02:55 UTC+1)
- **Auteur** : devops (carte `t_172bcb03`)
- **Objet** : mise à disposition du site vitrine **Soleya** sur une URL d'aperçu **publique et vérifiée**, pour validation client avant mise en production définitive.
- **Références** : `docs/vitrine-chaussures.md` (spec), `docs/rapports/secu-vitrine-chaussures.md` (audit + re-validation `t_585f13ef`), `docs/rapports/qa-vitrine-chaussures.md`, `docs/rapports/revue-vitrine-chaussures.md`, carte `t_481c0153`.
- **Code déployé** : `main` @ `b11e440b077e4f118662acf456393742a803a327` (HEAD local = `origin/main` au moment du déploiement ; contient SEC-1 `5d15f21` et SEC-2 `18b1ede`).
- **Périmètre** : `apps/vitrine` (site statique Vite/React, sortie `dist/`, aucun backend, aucune variable d'environnement, aucune base de données). **Aucun fichier de code modifié** ; seul fichier créé/committé : ce rapport.

## Verdict

**APERÇU PUBLIC EN LIGNE ET VÉRIFIÉ** — production non déployée, en attente de validation humaine.

| Élément | Valeur |
|---|---|
| **URL d'aperçu (à transmettre au client)** | **https://soleya-vitrine-jux6anr40-minwi.vercel.app** |
| Déploiement | `dpl_546xd8ChhQZVUW2op3a4tUytrtUx` — cible **Preview**, `READY` |
| Projet Vercel | `soleya-vitrine` (équipe `minwi`) — id `prj_ghDc7cIlywLOOns1Fq0K3bwzZKiZ`, org `team_pnVipgekgEi0L1kFw2R9ZCRB` |
| Inspecteur | https://vercel.com/minwi/soleya-vitrine/546xd8ChhQZVUW2op3a4tUytrtUx |
| Bundle servi | `assets/index-C82ZC62M.js` (418 686 octets) — identique au build local |

### Point de transparence — premier déploiement assigné à `production` par Vercel

La commande passée est `vercel deploy --yes` **sans `--prod`**. Vercel assigne automatiquement le **premier** déploiement d'un projet neuf à l'environnement `production` (message CLI : *« This is the project's first deployment, so it was assigned to production. Future deployments will be preview deployments unless you use --prod. »*). Conséquence factuelle :

- `dpl_BNycgyzyvw18ysSiZRgEZdz67mVD` → https://soleya-vitrine-31xze49zs-minwi.vercel.app (`target: production`, `READY`, `X-Robots-Tag: noindex`)
- alias de projet https://soleya-vitrine.vercel.app pointe sur ce déploiement (contenu identique, **sans** `noindex`)

Un second `vercel deploy --yes` a ensuite produit le déploiement **Preview** retenu comme URL d'aperçu (`dpl_546xd8…`, `readyState: READY`, `target: preview/null`, `X-Robots-Tag: noindex`). **Aucun `--prod` n'a été demandé**, aucun domaine personnalisé n'est configuré, et les trois URLs servent le même bundle `index-C82ZC62M.js`. L'alias `soleya-vitrine.vercel.app` existe donc comme effet de bord de la règle Vercel ; s'il faut le retirer, cela passe par une suppression de déploiement (action irréversible) → décision humaine, non faite ici.

L'exception « déployer `--prod` sur un projet distinct `soleya-apercu` » prévue par la carte **n'a pas été nécessaire** : la désactivation de Vercel Authentication a suffi à rendre l'aperçu public.

---

## 1. Build local

```
$ cd C:/Users/PC/dev-team/apps/vitrine && npm ci
added 173 packages, and audited 175 packages
6 vulnerabilities (3 moderate, 3 critical)   # dev-only : vitest/@vitest/mocker/tinypool/esbuild — finding DEV-1 déjà connu, hors périmètre

$ npm run build
> vitrine@0.1.0 prebuild
> node scripts/sync-design-system.mjs
[sync-ds] design system synchronisé → apps/vitrine/design-system (src, tailwind.config.ts, package.json, tsconfig.json)
> vitrine@0.1.0 build
> tsc --noEmit && vite build
vite v5.4.21 building for production...
✓ 160 modules transformed.
dist/index.html                                          0.75 kB │ gzip:   0.44 kB
dist/assets/fraunces-latin-wght-normal-rT_7SC_4.woff2   36.44 kB
dist/assets/fraunces-latin-wght-italic-CgrjoJOe.woff2   45.55 kB
dist/assets/index-BKhZ-bAQ.css                          47.21 kB │ gzip:  13.04 kB
dist/assets/index-C82ZC62M.js                          418.31 kB │ gzip: 129.28 kB
✓ built in 5.53s   (exit 0)
```

Build Vercel (cloud, région `iad1` Washington D.C., machine 2 cœurs / 8 Go) : `npm install` (173 paquets) puis `npm run build` → succès, `readyState: READY` en 13 s (production) et 15 s (preview). Journaux complets : artefacts de la carte (`deploy.log`, `deploy-preview.log`).

## 2. Projet Vercel

```
$ vercel link --yes --project soleya-vitrine
  Detected Vite (Build Command: vite build, Output Directory: dist)
✓ Created         minwi/soleya-vitrine
> Connecting GitHub repository: https://github.com/KINHOUE/dev-team
Error: Failed to link KINHOUE/dev-team. You need to add a Login Connection to your GitHub account first. (400)
```

- Le lien GitHub échoue (aucune *Login Connection* GitHub sur le compte Vercel) : **sans effet** sur le déploiement CLI ; cela signifie simplement qu'aucun déploiement automatique sur push n'est branché pour l'instant (`vercel git connect` à faire plus tard si souhaité).
- `apps/vitrine/.vercel/project.json` : `{"projectId":"prj_ghDc7cIlywLOOns1Fq0K3bwzZKiZ","orgId":"team_pnVipgekgEi0L1kFw2R9ZCRB","projectName":"soleya-vitrine"}`.
- Le CLI a créé `apps/vitrine/.env.local` (`VERCEL_OIDC_TOKEN`, secret local) et ajouté deux lignes à `apps/vitrine/.gitignore`. Le `.gitignore` a été **restauré** (`git checkout -- apps/vitrine/.gitignore`) : `.vercel` (ligne 3) et `*.local` (ligne 4) y étaient déjà, donc `.vercel/` et `.env.local` restent ignorés par git (`git check-ignore -v` vérifié). **Aucun secret ni `.vercel/` committé.**
- `vercel project ls` après opération : `soleya-vitrine` ajouté ; `web`, `api`, `le-baobab-abidjan`, `t_da6ec598`, `t_75bbcf4b`, `belle-coiffure-contact` inchangés (aucun autre projet touché).

## 3. Protection d'accès des déploiements

État initial : `ssoProtection = {"deploymentType":"all_except_custom_domains"}`, `passwordProtection` absent.

```
$ vercel api "/v9/projects/prj_ghDc7cIlywLOOns1Fq0K3bwzZKiZ?teamId=team_pnVipgekgEi0L1kFw2R9ZCRB" \
    -X PATCH --input patch-sso.json     # patch-sso.json = {"ssoProtection": null}
exit 0
```

Contrôle par relecture (`GET /v9/projects/<id>`) :

```json
{"ssoProtection":null,"passwordProtection":null,"framework":"vite","name":"soleya-vitrine","id":"prj_ghDc7cIlywLOOns1Fq0K3bwzZKiZ","nodeVersion":"26.x"}
```

## 4. Vérifications HTTP anonymes (curl sans cookie, sans jeton)

### 4.1 Codes et redirections

| URL | HTTP | Redirection |
|---|---|---|
| `https://soleya-vitrine-jux6anr40-minwi.vercel.app/` (preview) | **200** | aucune |
| `https://soleya-vitrine.vercel.app/` (alias) | **200** | aucune |
| `https://soleya-vitrine-31xze49zs-minwi.vercel.app/` (prod auto) | **200** | aucune |

Aucun 302 vers `vercel.com/sso-api` : l'aperçu est **public**.

```
$ curl -sS -D headers-preview.txt -o body-preview.html \
    -w "code=%{http_code} size=%{size_download} redirect=%{redirect_url}\n" \
    https://soleya-vitrine-jux6anr40-minwi.vercel.app
code=200 size=917 redirect=

$ grep -o "<title>[^<]*" body-preview.html
<title>Soleya — Chaussures pour toute la famille à Abidjan
```

Titre identique sur l'alias et le déploiement de production ; `assets/index-C82ZC62M.js` référencé sur les trois URLs.

### 4.2 Routes SPA et assets

```
$ for p in "/" "/mentions-legales" "/confidentialite" "/cgv" "/route-inconnue-xyz" "/assets/inexistant-xyz.js" "/favicon.svg"; do
    curl -sS -o NUL -w "$p -> %{http_code} (ct=%{content_type})\n" "https://soleya-vitrine-jux6anr40-minwi.vercel.app$p"; done
/ -> 200 (ct=text/html; charset=utf-8)
/mentions-legales -> 200 (ct=text/html; charset=utf-8)
/confidentialite -> 200 (ct=text/html; charset=utf-8)
/cgv -> 200 (ct=text/html; charset=utf-8)
/route-inconnue-xyz -> 200 (ct=text/html; charset=utf-8)
/assets/inexistant-xyz.js -> 404 (ct=text/plain; charset=utf-8)
/favicon.svg -> 200 (ct=image/svg+xml)
```

3 routes légales en `200`, repli SPA en `200` sur URL inconnue, asset inexistant en `404` (les rewrites de `vercel.json` n'écrasent pas les 404 d'assets).

### 4.3 Contrôle du bundle réellement servi (`verify-deployed-bundle.sh`)

```
$ export TMPDIR="C:/Users/PC/AppData/Local/hermes/profiles/devops/cache/scratch/vt"
$ bash ".../web-mobile-dev/scripts/verify-deployed-bundle.sh" \
    "https://soleya-vitrine-jux6anr40-minwi.vercel.app" \
    "Soleya" "Homme" "Femme" "Enfant" "OpenStreetMap" "Mentions légales" \
    "Conditions générales de vente" "Politique de confidentialité" \
    "Essayage en boutique" "Échange sous 7 jours" "Conseil personnalisé"
bundle : assets/index-C82ZC62M.js (HTTP 200, 418686 octets)
  190097 Soleya
  190777 Homme
  190804 Femme
  190832 Enfant
  198929 OpenStreetMap
  196551 Mentions légales
  199841 Conditions générales de vente
  197964 Politique de confidentialité
  190546 Essayage en boutique
  190616 Échange sous 7 jours
  190693 Conseil personnalisé
exit=0
```

Le hash du bundle servi est **identique** au build local (`index-C82ZC62M.js`, même taille) : c'est bien le code de `main` @ `b11e440` qui est en ligne, pas un ancien build en cache.

### 4.4 En-têtes de sécurité en ligne (issus de `apps/vitrine/vercel.json`)

Relevés sur les trois URLs et sur la route SPA `/cgv` — **les 6 en-têtes sont présents** :

```
HTTP/1.1 200 OK
Content-Security-Policy: default-src 'self'; img-src 'self' data: https://*.tile.openstreetmap.org; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; font-src 'self'; frame-ancestors 'none'; base-uri 'self'; object-src 'none'
Permissions-Policy: camera=(), microphone=(), geolocation=()
Referrer-Policy: strict-origin-when-cross-origin
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-Robots-Tag: noindex          # preview + déploiement prod ; absent sur l'alias soleya-vitrine.vercel.app
X-Vercel-Cache: HIT
```

`X-Robots-Tag: noindex` est ajouté par Vercel sur les URLs de déploiement/preview (utile : l'aperçu n'est pas indexable). L'alias `soleya-vitrine.vercel.app`, lui, n'a **pas** `noindex`.

## 5. Vérifications navigateur sur l'URL en ligne (Chromium, `browser_exec`)

- Page d'accueil : titre `Soleya — Chaussures pour toute la famille à Abidjan`, H1 « Le pas juste, pour toute la famille. », 6 588 caractères de texte rendus.
- **Carte Leaflet : 12/12 tuiles OpenStreetMap chargées** (`img.leaflet-tile` `complete && naturalWidth > 0`), marqueur `.leaflet-marker-icon` présent, conteneur Leaflet rendu (quartier Angré/Cocody visible sur la capture).
- Police **Fraunces** chargée (`document.fonts`, statut `loaded`), auto-hébergée.
- **0 violation CSP** (`securitypolicyviolation` armé via `Page.addScriptToEvaluateOnNewDocument` avant navigation) et **0 erreur** `window.error` / `unhandledrejection`.
- Routes en ligne : `/mentions-legales` → H1 « Mentions légales » ; `/confidentialite` → H1 « Politique de confidentialité » ; `/cgv` → H1 « Conditions générales de vente » (0 violation CSP) ; `/route-inconnue-xyz` → redirection client vers `/` (H1 accueil).
- Navigation SPA par clic : accueil → clic sur le lien `/mentions-legales` → `/mentions-legales`, H1 « Mentions légales ».
- Captures : `live-accueil.png`, `live-carte.png`, `live-mentions-legales.png` (artefacts de la carte `t_172bcb03`).

## 6. Mises en garde — ce qui reste à valider / personnaliser

1. **Production non déployée — en attente de validation humaine.** Aucun `--prod` n'a été demandé. La publication définitive (et a fortiori un domaine personnalisé) exige l'autorisation explicite de l'humain. Le seul état « production » existant est celui assigné automatiquement par Vercel au premier déploiement (§ Point de transparence).
2. **Contenu de démonstration** : textes, produits, prix, avis, FAQ et coordonnées sont dans `apps/vitrine/src/content/site.ts` et doivent être personnalisés par le client avant mise en production.
3. **Identifiants légaux fictifs** : raison sociale, RCCM, numéro de téléphone (`phoneE164` placeholder → lien `tel:` invalide, finding INFO-1), e-mail de contact et hébergeur sont des exemples — mentions légales, confidentialité et CGV à faire valider par un juriste (l'encart affiché dans `/mentions-legales` le rappelle).
4. **Pas de CI/CD sur push** : le lien GitHub a échoué (`Login Connection` absente sur le compte Vercel). Chaque nouveau déploiement se fait pour l'instant via `vercel deploy --yes` depuis `apps/vitrine` (`vercel git connect` à ajouter si l'on veut le déploiement automatique).
5. **`.vercel/` et `.env.local`** : présents localement dans `apps/vitrine`, ignorés par git (`.vercel` et `*.local` dans `apps/vitrine/.gitignore`). Ne jamais les committer ; ne pas régénérer `VERCEL_OIDC_TOKEN` dans le dépôt.
6. **Alias `soleya-vitrine.vercel.app`** : sert le même contenu sans `noindex` ; si l'on veut un aperçu strictement non indexable, utiliser l'URL preview ci-dessus et retirer l'alias (décision humaine).
7. **Limites du contrôle** : vérifications faites depuis le poste de l'agent (curl + Chromium) ; pas de test multi-navigateurs, pas de test mobile physique, pas de mesure de performance/Lighthouse. `npm audit` complet conserve 6 vulnérabilités **dev-only** (vitest/tinypool/esbuild — finding DEV-1 déjà connu, absentes du bundle servi).

## 7. Commandes reproductibles

```bash
# build local
cd C:/Users/PC/dev-team/apps/vitrine && npm ci && npm run build

# lier / créer le projet (déjà fait)
vercel link --yes --project soleya-vitrine
cat .vercel/project.json

# rendre l'aperçu public (déjà fait)
printf '%s' '{"ssoProtection": null}' > patch-sso.json
vercel api "/v9/projects/prj_ghDc7cIlywLOOns1Fq0K3bwzZKiZ?teamId=team_pnVipgekgEi0L1kFw2R9ZCRB" -X PATCH --input patch-sso.json

# déployer un nouvel aperçu (jamais --prod sur soleya-vitrine)
vercel deploy --yes

# vérifier en anonyme
curl -sS -o NUL -w "%{http_code} %{redirect_url}\n" https://soleya-vitrine-jux6anr40-minwi.vercel.app/
curl -sS https://soleya-vitrine-jux6anr40-minwi.vercel.app/ | grep -o "<title>[^<]*"
curl -sS -D - -o NUL https://soleya-vitrine-jux6anr40-minwi.vercel.app/ | grep -iE "content-security-policy|x-content-type-options|referrer-policy|x-frame-options|permissions-policy|strict-transport-security"

# rollback d'un aperçu : redéployer le commit précédent, ou promouvoir un autre déploiement depuis le dashboard Vercel
```

**Rollback** : le projet n'a que deux déploiements identiques (même bundle). Pour revenir à un état antérieur, redéployer le commit voulu de `main` par `vercel deploy --yes` ; aucune suppression de déploiement n'a été effectuée.
