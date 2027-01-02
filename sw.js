// Offline: Hülle und Paket kommen sofort aus dem Speicher und werden im Hintergrund erneuert (gilt ab dem nächsten Öffnen).
// Mit ?frisch fragt die Hülle direkt im Netz nach und legt die Antwort gleich in den Speicher. Ersetzt dieses Skript ein älteres, lädt es die offene App einmal neu.
const V = 'zimba-privat-3', D = ['./', 'zimba.bin', 'icon-180.png', 'icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(D.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const alt = (await caches.keys()).filter(x => x.startsWith('zimba-privat-') && x !== V); await Promise.all(alt.map(x => caches.delete(x))); await self.clients.claim();
  if (alt.length) for (const c of await self.clients.matchAll({ type: 'window' })) { const u = new URL(c.url); u.search = '?neu'; c.navigate?.(u.href).catch(() => {}); } // ?neu, weil dieselbe Adresse mit #k=… nicht neu laden würde
})()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.search === '?frisch') { e.respondWith(fetch(u.origin + u.pathname, { cache: 'no-cache' }).then(async r => { if (r.ok) await (await caches.open(V)).put(u.pathname.endsWith('/') ? './' : u.pathname, r.clone()); return r; })); return; }
  e.respondWith(caches.open(V).then(async c => { const alt = await c.match(e.request, { ignoreSearch: true }), neu = fetch(e.request.mode === 'navigate' ? e.request.url : e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(e.request.mode === 'navigate' ? './' : e.request, r.clone()); return r; }); if (alt) { e.waitUntil(neu.catch(() => {})); return alt; } return neu; }));
});
