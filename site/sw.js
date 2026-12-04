/* Service Worker der Lern-Apps.
   Die Platzhalter für Version und Dateiliste (Zeilen mit const VERSION und const PRECACHE) ersetzt
   scripts/build.mjs durch den Inhalts-Hash und die Dateiliste. Hier im Kommentar dürfen sie nicht stehen.
   Strategie: Alles wird beim Installieren vorab zwischengespeichert (offline-fähig).
   Ändert sich ein Inhalt, ändert sich der Hash, der Browser installiert eine neue Version
   im Hintergrund und die Shell zeigt "Neue Version verfügbar". */
const VERSION = '__VERSION__';
const CACHE = 'lern-apps-' + VERSION;
const PRECACHE = __PRECACHE__;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      cache.addAll(PRECACHE.map((u) => new Request(u, { cache: 'reload' })))
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('lern-apps-') && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      return await fetch(req);
    } catch (err) {
      if (req.mode === 'navigate') {
        const shell = await cache.match('./index.html');
        if (shell) return shell;
      }
      throw err;
    }
  })());
});
