const scope = new URL(self.registration.scope);
const cacheName = `sentinel-shell:${scope.pathname}:1.0.2-r2`;
const cachePrefix = cacheName.slice(0, cacheName.lastIndexOf(':') + 1);
const files = [
  './', './index.html', './style.css', './app.js', './model.js',
  './storage.js', './i18n.js', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png'
];
const shell = new URL('./', scope);
const index = new URL('./index.html', scope);
const allowed = new Set(files.map(file => new URL(file, scope).href));

self.addEventListener('install', event => {
  const requests = [...allowed].map(url => new Request(url, { cache: 'reload' }));
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(requests);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    const obsolete = keys.filter(key => key.startsWith(cachePrefix) && key !== cacheName);
    await Promise.all(obsolete.map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== scope.origin) return;
  // A route fragment or search string must not change the shell used by a navigation.
  const isShellNavigation = request.mode === 'navigate'
    && [shell.pathname, index.pathname].includes(url.pathname);
  const key = isShellNavigation ? shell.href : url.href;
  if (!allowed.has(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return (await cache.match(key)) ?? fetch(request);
  })());
});
