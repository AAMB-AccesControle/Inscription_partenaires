/* Service worker « réseau d'abord » : la version en ligne est toujours
   servie en priorité ; la copie locale ne sert qu'en cas de coupure.
   (L'ancienne version servait la copie locale en priorité et ne se
   mettait jamais à jour.) */
const CACHE_NAME = 'partenaire-aamb-v1.7';
const FILES = ['./', './index.html', './app.js', './pdf.js', './config-defaut.js', './jspdf.umd.min.js', './logo-aamb.png', './diagora-web.jpg', './manifest.json'];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE_NAME).then(cache => Promise.all(FILES.map(f => cache.add(f).catch(() => null)))));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    const hadOld = keys.some(k => k !== CACHE_NAME);
    await Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)));
    await self.clients.claim();
    // Les visiteurs bloqués sur l'ancienne version sont rechargés une fois.
    if (hadOld) {
      const clients = await self.clients.matchAll({ type: 'window' });
      clients.forEach(c => { try { c.navigate(c.url); } catch (e) { /* ignore */ } });
    }
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  // On ne touche qu'aux fichiers du site (jamais au Google Apps Script).
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(req).then(res => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE_NAME).then(c => c.put(req, copy)).catch(() => {}); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
  );
});
