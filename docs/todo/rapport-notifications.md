# Livraison — Notifications push (web + mobile)

Date : 18 novembre 2026
Périmètre : ajout des notifications push à la Todo App v2 (rappel d'échéance de tâche + alerte de dépassement de budget), web (PWA) et mobile (Expo).

## URLs de production

- Web / PWA : https://web-blond-zeta-0qhsvs6qxj.vercel.app
- API : https://api-seven-vert-95.vercel.app/api

## Backend (Express + Prisma)

### Schéma (migration additive `migration-add-notifications.sql`)
- Table `PushSubscription` : `userId` (FK cascade), `platform` (`web`/`mobile`), `endpoint`/`p256dh`/`auth` (web), `expoToken` (mobile).
- Champ `dueNotifiedAt` sur `Task` (évite de renvoyer le rappel à chaque exécution du cron).

### Endpoints (`/notifications`, tous sous `requireAuth` sauf le cron)
- `POST /subscriptions` — enregistre/upsert un abonnement web ou mobile (validation Zod : web exige endpoint+p256dh+auth, mobile exige expoToken).
- `GET /subscriptions` — liste (sans les clés de chiffrement).
- `DELETE /subscriptions/:id` — désabonnement.
- `POST /test` — envoie une notification de test à tous les abonnements.
- `POST /check-user` — vérifie les échéances de l'utilisateur courant (appelé au chargement de l'app).
- `POST /check` — vérifie les échéances de TOUS les utilisateurs (cron Vercel, protégé par `CRON_SECRET` en header Bearer).

### Envoi
- **Web Push** : `web-push` (clés VAPID en env), chargé **à la demande** (`require` CommonJS) — l'import en tête faisait planter la fonction serverless sous `@vercel/node` (500 sur toutes les routes, y compris `/health`).
- **Mobile** : Expo Push Service (`https://exp.host/--/api/v2/push/send`).

### Événements déclencheurs
- **Dépassement de budget global** : détecté au moment de la création d'une dépense (`POST /expenses`), uniquement au franchissement du plafond (total avant ≤ budget < total après).
- **Échéance de tâche** : rappel ≤ 1 h avant, via le cron quotidien (9 h UTC) **et** au chargement de l'app (`/check-user`).

## Web (PWA)

- Service worker custom (`src/sw.ts`, mode `injectManifest` de vite-plugin-pwa) : handler `push` (affiche la notification) + `notificationclick` (ouvre l'app).
- `src/lib/push.ts` : permission, abonnement (`PushManager.subscribe` avec la clé VAPID publique), désabonnement.
- `src/components/NotificationSettings.tsx` : bouton Activer/Désactiver + notification de test, intégré dans Paramètres.
- Clé VAPID publique exposée au build via `VITE_VAPID_PUBLIC_KEY` (la privée reste serveur).

## Mobile (Expo)

- `expo-notifications` installé + plugin déclaré dans `app.json`.
- `src/lib/push.ts` : permission + `getExpoPushTokenAsync`.
- `src/components/NotificationSettings.tsx` : activation + test, intégré dans l'onglet Paramètres.
- **Contrainte** : le push à distance exige un `extra.eas.projectId` (via `eas init`) ET un dev build EAS — ne fonctionne pas dans Expo Go.

## Preuves d'exécution (18/11/2026)

| Vérification | Résultat |
|---|---|
| Tests API | **33/33** (dont 8 nouveaux `notifications.test.ts`) |
| Typecheck API / web / mobile | ✅ |
| Build web + service worker | ✅ (`sw.js`, handler `push` présent) |
| Export Android | ✅ (bundle 2,7 Mo) |
| API prod `/health` | HTTP 200 |
| API prod `/notifications/check` sans secret | HTTP 401 |
| Web prod (index, sw.js, manifest) | HTTP 200 |
| Clé VAPID publique dans le bundle web | ✅ |

## Limites connues

- **Mobile** : push inactif tant qu'un dev build EAS n'est pas produit (Expo Go ne reçoit pas de push distant).
- **Cron Vercel** : plan Hobby limité à 1 exécution/jour → rappel d'échéance une fois par jour, compensé par la vérification au chargement de l'app.
- **Notifications au premier plan** (web/mobile) : le rappel arrive en notification système ; l'affichage in-app n'est pas personnalisé.
- Audit `secu` non relancé sur cette itération (le nouveau code est couvert par `requireAuth` + isolation `userId` + validation Zod + `CRON_SECRET`).
