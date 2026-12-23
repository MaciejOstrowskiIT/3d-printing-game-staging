const revision = 'af8ab9017d2d77684d72e0f7378ec9655396931ba7b37f1894f68b95111d77ac';
const files = ["assets/PlayerDialogs-BOEdaSAw.js","assets/ShopDialog-BEgQ-las.js","assets/barlow-condensed-latin-600-normal-DepVgxBB.woff2","assets/barlow-condensed-latin-700-normal-v1xN8_Wq.woff2","assets/barlow-condensed-latin-ext-600-normal-18ESti3H.woff2","assets/barlow-condensed-latin-ext-700-normal-CwuXbfVR.woff2","assets/barlow-latin-400-normal-qiz4-Cze.woff2","assets/barlow-latin-500-normal-BPAOfeC8.woff2","assets/barlow-latin-600-normal-DILqtrty.woff2","assets/barlow-latin-ext-400-normal-HxX4XjxC.woff2","assets/barlow-latin-ext-500-normal-DOaysfXq.woff2","assets/barlow-latin-ext-600-normal-B8NK_A3D.woff2","assets/en-DVWnGj3D.js","assets/index-BK-DCwmV.js","assets/index-rLmie8sj.css","assets/pl-DO8qiIqE.js","assets/presetData-Df_WJ2ZH.js","index.html","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png","icon-512-maskable.png","screenshot-narrow.webp","screenshot-wide.webp"];
// The build prepends the emitted asset list and its content hash.
const worker = /** @type {ServiceWorkerGlobalScope & typeof globalThis} */ (self);
const scope = new URL(worker.registration.scope);
const cachePrefix = `printworks:${scope.pathname}:`;
const cacheName = cachePrefix + revision;
const shell = new URL('index.html', scope).href;
const assets = new Set(files.map(file => new URL(file, scope).href));

worker.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(files.map(file => new Request(new URL(file, scope), {
      // Hashed assets can safely reuse the HTTP cache. The entry and PWA metadata have stable URLs.
      cache: file.startsWith('assets/') ? 'force-cache' : 'reload',
    }))),
  ));
});

worker.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(cachePrefix) && name !== cacheName).map(name => caches.delete(name)));
    await worker.clients.claim();
  })());
});

worker.addEventListener('message', event => {
  if (event.data === 'activate-update') event.waitUntil(worker.skipWaiting());
});

worker.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const isEntry = request.mode === 'navigate' && url.origin === scope.origin
    && (url.pathname === scope.pathname || url.pathname === new URL(shell).pathname);
  const key = isEntry ? shell : url.href;
  if (assets.has(key)) {
    event.respondWith(caches.open(cacheName).then(async cache => (await cache.match(key)) ?? fetch(request)));
  }
});
