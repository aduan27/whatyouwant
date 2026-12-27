const CACHE_PREFIX = 'jintian-zuo-shenme:' + self.registration.scope + ':';
const CACHE = CACHE_PREFIX + '285';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(
    ASSETS.map((asset) => new Request(new URL(asset, self.registration.scope), { cache: 'reload' }))
  )));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (!url.href.startsWith(self.registration.scope)) return;
  if (e.request.mode === 'navigate') {
    if (url.pathname !== new URL(self.registration.scope).pathname &&
        url.pathname !== new URL('index.html', self.registration.scope).pathname) return;
    e.respondWith(caches.open(CACHE).then(async (cache) => {
      return (await cache.match('./index.html')) || fetch(e.request);
    }));
    return;
  }
  if (ASSETS.some((asset) => new URL(asset, self.registration.scope).href === url.href)) {
    e.respondWith(caches.open(CACHE).then(async (cache) => {
      return (await cache.match(e.request)) || fetch(e.request);
    }));
  }
});
