const CACHE = 'game-2048-v1';
const CORE = ['./', 'index.html', 'style.css?v=1', 'app.js?v=1', 'themes.js?v=1', 'tema-hidup.js?v=1', 'manifest.json', 'icon.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'favicon-32.png'];
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE.map((u) => new Request(u, { cache: 'no-store' })))).catch(() => {}));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('game-2048-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const isPage = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
  e.respondWith((async () => {
    try {
      const res = await fetch(isPage ? new Request(req, { cache: 'no-store' }) : req);
      if (res && res.ok && (res.type === 'basic' || res.type === 'cors')) { const c = await caches.open(CACHE); c.put(req, res.clone()); }
      return res;
    } catch (err) {
      const hit = await caches.match(req) || (isPage ? await caches.match('index.html') : null);
      if (hit) return hit;
      throw err;
    }
  })());
});
