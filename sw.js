/* הרשת קודם, כדי שעדכון יגיע מיד; בלי אינטרנט עובדים מהעותק השמור. */
const C = 'tzalachat-0.2.0', F = ['./', 'index.html', 'app.css', 'calc.js', 'cal.js', 'app.js', 'foods.json', 'products.json', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(F.map(u => new Request(u, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('tzalachat-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const keep = r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; };
  const hit = () => caches.match(e.request, { ignoreSearch: true });
  if (/(foods|products)\.json/.test(e.request.url)) return e.respondWith(hit().then(r => r || fetch(e.request).then(keep)));
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(keep).catch(hit));
});
