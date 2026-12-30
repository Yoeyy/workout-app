// Lets the app open with no signal. It always asks the network first, so a new
// version shows up the next time you open the app online; the saved copy is only
// used when the network fails or takes more than a few seconds.
const CACHE = 'workout-shell';
const FILES = [
  './',
  'index.html',
  'styles.css',
  'deck.js',
  'storage.js',
  'rotation.js',
  'sync.js',
  'rest.js',
  'app.js',
  'manifest.webmanifest',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  // Only the app's own files. Requests to the Google Sheet pass straight through.
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(request, { ignoreSearch: true });
    const fresh = fetch(request.url, { cache: 'no-cache' }).then(async (response) => {
      if (response.ok) await cache.put(request, response.clone());
      else if (saved) return saved;
      return response;
    });
    if (!saved) return fresh;
    const slow = new Promise((resolve) => setTimeout(() => resolve(saved), 3000));
    return Promise.race([fresh.catch(() => saved), slow]);
  })());
});
