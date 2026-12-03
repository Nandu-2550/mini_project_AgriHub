/**
 * AgriHub — Service Worker (public/sw.js)
 *
 * Cache-first strategy with versioned cache name.
 *
 * Install:  pre-cache '/', '/index.html', '/manifest.json'
 * Fetch:    cache-first → network fallback → /index.html for navigation
 * Activate: delete old caches when version bumps
 */

const CACHE_NAME = 'agrihub-v1';

const SHELL_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
];

// ---------------------------------------------------------------------------
// Install — pre-cache the app shell
// ---------------------------------------------------------------------------
self.addEventListener('install', (event) => {
  self.skipWaiting();

  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(
        SHELL_ASSETS.map((url) => cache.add(url).catch(() => {}))
      )
    )
  );
});

// ---------------------------------------------------------------------------
// Activate — delete stale caches from previous SW versions
// ---------------------------------------------------------------------------
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((key) => (key !== CACHE_NAME ? caches.delete(key) : null))
      )
    ).then(() => self.clients.claim())
  );
});

// ---------------------------------------------------------------------------
// Fetch — cache-first strategy
// ---------------------------------------------------------------------------
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== 'GET') return;

  // Skip cross-origin requests
  if (url.origin !== self.location.origin) return;

  // API routes — network only (never cache)
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/socket.io')) {
    return;
  }

  // Navigation requests — cache first, network fallback, then /index.html
  if (request.mode === 'navigate') {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).catch(() =>
          caches.match('/index.html')
        );
      })
    );
    return;
  }

  // All other assets (JS, CSS, images) — cache first, network fallback
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;

      return fetch(request).then((response) => {
        // Cache valid responses for future use
        if (response.ok || response.status === 0) {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(request, responseClone);
          });
        }
        return response;
      }).catch(() =>
        new Response('Offline', { status: 503 })
      );
    })
  );
});

// ---------------------------------------------------------------------------
// Message handler — allow pages to trigger skipWaiting programmatically
// ---------------------------------------------------------------------------
self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
