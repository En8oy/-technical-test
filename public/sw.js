/**
 * Service worker: offline support + web push. Plain JS (served as-is from public/).
 * Registered by src/lib/pwa.web.ts.
 *
 * Caching is deliberately conservative so users never get stuck on an old version:
 *  - Page navigations: NETWORK FIRST; the cached app shell is only used offline.
 *  - /_expo/static/* (content-hashed JS/CSS) and exported /assets/* (hashed file
 *    names: fonts, images): CACHE FIRST, they never change. Dev-server assets carry a
 *    query string (?unstable_path=…) and are skipped.
 *  - Everything else (API calls, dev server files): straight to the network.
 * Bump CACHE_VERSION to drop old caches after changing this file.
 */
const CACHE_VERSION = 'v2';
const SHELL_CACHE = `shell-${CACHE_VERSION}`;
const STATIC_CACHE = `static-${CACHE_VERSION}`;
const APP_SHELL = '/index.html';
const DEFAULT_ICON = '/icons/icon-192.png';

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.add(APP_SHELL))
      .catch(() => {}),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => ![SHELL_CACHE, STATIC_CACHE].includes(k)).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(SHELL_CACHE).then((cache) => cache.put(APP_SHELL, copy));
          return response;
        })
        .catch(() => caches.match(APP_SHELL)),
    );
    return;
  }

  const hashed = url.pathname.startsWith('/_expo/static/') || (url.pathname.startsWith('/assets/') && !url.search);
  if (hashed) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            const copy = response.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy));
            return response;
          }),
      ),
    );
  }
});

/**
 * Push payload sent by the backend (JSON):
 *   { "title": "Order shipped", "body": "Your order #123 is on its way", "url": "/details/123" }
 * `url` is opened when the notification is tapped.
 */
self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : '' };
  }
  event.waitUntil(
    self.registration.showNotification(data.title || self.registration.scope, {
      body: data.body,
      icon: data.icon || DEFAULT_ICON,
      badge: DEFAULT_ICON,
      data: { url: data.url || '/' },
    }),
  );
});

/** Tap: focus an open tab and tell the app where to go (src/lib/push.web.ts), or open a new one. */
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      const client = clients.find((c) => new URL(c.url).origin === self.location.origin);
      if (client) {
        client.postMessage({ type: 'notification-click', url });
        return client.focus();
      }
      return self.clients.openWindow(url);
    }),
  );
});
