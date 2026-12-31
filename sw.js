// Offline: Hülle und Paket kommen sofort aus dem Speicher und werden im Hintergrund erneuert (gilt ab dem nächsten Öffnen).
const V = 'zimba-privat-1', D = ['./', 'zimba.bin', 'icon-180.png', 'icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(D.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('zimba-privat-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(V).then(async c => { const alt = await c.match(e.request, { ignoreSearch: true }), neu = fetch(e.request.mode === 'navigate' ? e.request.url : e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(e.request.mode === 'navigate' ? './' : e.request, r.clone()); return r; }); if (alt) { e.waitUntil(neu.catch(() => {})); return alt; } return neu; }));
});
