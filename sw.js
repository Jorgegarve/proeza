/* Abre al instante desde la caché y se actualiza por detrás para la próxima vez. */
const CACHE = 'proeza-7ae40a5b38', BASE = ['./', 'index.html', 'estilo.css', 'datos.js', 'motor.js', 'nube.js', 'app.js', 'manifest.webmanifest', 'icono-192.png', 'icono-512.png', 'icono-180.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('proeza-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !/^https?:/.test(e.request.url)) return;
  const o = new URL(e.request.url).origin; if (o !== location.origin && !o.endsWith('.googleapis.com') && !o.endsWith('.gstatic.com')) return;   /* la API de datos nunca pasa por la caché */
  const clave = e.request.mode === 'navigate' && !/\.\w+$/.test(new URL(e.request.url).pathname) ? './' : e.request;
  e.respondWith(caches.match(clave).then(c => { const r = fetch(e.request).then(x => { if (x.ok) { const y = x.clone(); caches.open(CACHE).then(q => q.put(clave, y)); } return x; }); if (c) { r.catch(() => { }); return c; } return r; }));
});
