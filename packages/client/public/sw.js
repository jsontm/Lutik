const CACHE_NAME = 'lutik-shell-v5';
const SHELL_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './favicon.ico',
  './favicon-32x32.png',
  './apple-touch-icon.png',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL_ASSETS))
      .catch(() => undefined)
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // Never cache live API, auth, health, or websocket endpoints
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/ws') || url.pathname === '/health') return;

  // Streamed studio orchestral OST stems (/music/*.mp3) & SFX fanfares (/sfx/*.mp3):
  // cache on-demand after first fetch, and never return index.html on failure so
  // the client falls back cleanly to live Web Audio synthesis.
  const isStudioAudioAsset = /\/(music|sfx)\/[a-z0-9_-]+\.(mp3|ogg|m4a)$/i.test(url.pathname);
  if (isStudioAudioAsset) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res.ok && res.type === 'basic') {
            const clone = res.clone();
            void caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => undefined);
          }
          return res;
        });
      })
    );
    return;
  }

  // Vite content-hashed bundles & images under /assets/ are immutable: serve cache-first for instant mobile loads
  const isHashedAsset = /\/assets\/[^/]+-[A-Za-z0-9_-]{6,}\.(js|css|webp|png|svg|woff2?)$/i.test(url.pathname);
  if (isHashedAsset) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res.ok && res.type === 'basic') {
            const clone = res.clone();
            void caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => undefined);
          }
          return res;
        });
      })
    );
    return;
  }

  // HTML shell & manifest stay network-first so updates roll out cleanly on reload
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok && res.type === 'basic') {
          const clone = res.clone();
          void caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => undefined);
        }
        return res;
      })
      .catch(() => caches.match(req).then((cached) => cached || caches.match('./index.html')))
  );
});
