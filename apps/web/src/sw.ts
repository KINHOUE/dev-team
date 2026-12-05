/// <reference lib="webworker" />
import { precacheAndRoute, createHandlerBoundToURL } from 'workbox-precaching';
import { registerRoute, NavigationRoute } from 'workbox-routing';
import { clientsClaim } from 'workbox-core';

declare const self: ServiceWorkerGlobalScope;

self.skipWaiting();
clientsClaim();

// Précache l'app shell (manifest injecté par vite-plugin-pwa).
precacheAndRoute(self.__WB_MANIFEST);

// Les navigations SPA retombent sur index.html. L'API (autre origine) n'est
// jamais interceptée ni mise en cache.
registerRoute(new NavigationRoute(createHandlerBoundToURL('/index.html')));

// Notification push reçue (Web Push) : on l'affiche.
self.addEventListener('push', (event) => {
  let payload: { title?: string; body?: string; url?: string } = {};
  try {
    payload = event.data?.json() ?? {};
  } catch {
    // Corps non JSON : on ignore.
  }
  const options: NotificationOptions = {
    body: payload.body ?? '',
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    data: payload.url ? { url: payload.url } : undefined,
  };
  event.waitUntil(self.registration.showNotification(payload.title ?? 'Mon Budget', options));
});

// Clic sur la notification : on ouvre (ou ramène au premier plan) l'app.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = event.notification.data as { url?: string } | undefined;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          return client.focus();
        }
      }
      return self.clients.openWindow(data?.url ?? '/');
    }),
  );
});

export {};
