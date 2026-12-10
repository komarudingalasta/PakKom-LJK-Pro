const cacheName = 'pakkom-pro-v233-adaptive-preview';
const oldProductionCache = 'pakkom-pro-v224-physical-boundary-lock';
const assets = [
  './', './index.html', './scanner/adaptive.mjs', './scanner/omr.mjs',
  './scanner/camera-validation.mjs', './vendor/pdfjs/pdf.min.mjs',
  './vendor/pdfjs/pdf.worker.min.mjs',
];
const scope = self.registration.scope;
const urls = new Set(assets.map(path => new URL(path, scope).href));

self.addEventListener('install', event => event.waitUntil(
  caches.open(cacheName).then(cache => cache.addAll(
    assets.map(path => new Request(new URL(path, scope), {cache: 'reload'})),
  )),
));
self.addEventListener('activate', event => event.waitUntil((async () => {
  if ((await caches.keys()).includes(oldProductionCache)) {
    const cache = await caches.open(oldProductionCache);
    await Promise.all((await cache.keys()).filter(request => request.url.startsWith(scope))
      .map(request => cache.delete(request)));
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || !url.href.startsWith(scope)) return;
  url.search = '';
  if (!urls.has(url.href)) return;
  event.respondWith(caches.open(cacheName).then(async cache => await cache.match(url.href) || fetch(event.request)));
});
