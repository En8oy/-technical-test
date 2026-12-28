/**
 * Service worker: offline support. Plain JS (served as-is from public/).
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
const CACHE_VERSION = 'v3';
const SHELL_CACHE = `shell-${CACHE_VERSION}`;
const STATIC_CACHE = `static-${CACHE_VERSION}`;
const APP_SHELL = '/index.html';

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
