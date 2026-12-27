// Copia tutti i file sul telefono e li serve anche senza rete.
const V = 'officina-457cacdf26', F = ["./", "app.js", "caratteri.css", "comune.js", "formule.css", "formule.js", "icona-192.png", "icona-512.png", "index.html", "manifest.json", "modelli.js", "offline.js", "runtime.css", "runtime.js"];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(F.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('officina-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(V).then(async c => (e.request.mode === 'navigate' ? await c.match('./') : await c.match(e.request, { ignoreSearch: true })) || fetch(e.request)));
});
