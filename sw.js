/* Mi Navidad: service worker mínimo.
   - La página siempre se pide primero a internet (así ves lo último) y, si no hay señal, se abre la última copia guardada.
   - Las llamadas a Firebase no se guardan. */
const CACHE = 'mi-navidad-v3';
const BASICOS = ['manifest.json', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(BASICOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((claves) => Promise.all(claves.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin || /\.(mp3|mp4)$/i.test(url.pathname)) return;   /* Firebase y lo de afuera pasa directo */
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copia = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copia)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('mi-navidad.html', { ignoreSearch: true })))
  );
});
