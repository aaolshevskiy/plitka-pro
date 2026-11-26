const CACHE = 'plytka-pro-v2';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache:'reload'})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
/* мережа першою, щоб нова версія з'являлась одразу; без інтернету — із кешу */
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    try {
      const res = await fetch(r, {cache:'no-cache'});
      if (res && res.ok) c.put(r, res.clone());
      return res;
    } catch (err) {
      return (await c.match(r, {ignoreSearch:true})) || (await c.match('index.html')) || Response.error();
    }
  }));
});
