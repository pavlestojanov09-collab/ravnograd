// Omogućava da igra radi bez interneta, kad je dodata na početni ekran telefona.
// Kad promeniš igru i ponovo je postaviš na GitHub, povećaj broj verzije ispod.
const VERZIJA = 'ravnograd-v1';
const FAJLOVI = [
  './', './index.html', './manifest.webmanifest', './ikona-192.png', './ikona-512.png',
  './sifra.js', './engine.js', './art.js', './grad-art.js', './likovi-art.js', './svet.js', './likovi.js',
  './zadaci.js', './zadaci2.js', './borba.js', './kreator.js', './torba.js', './putovanje.js',
  './radnje.js', './posle.js', './muzika.js', './igra.js',
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERZIJA).then(c => c.addAll(FAJLOVI)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== VERZIJA).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
// prvo pokušaj sa interneta (da drugari dobiju novu verziju), a bez interneta uzmi sačuvano
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const kopija = r.clone(); caches.open(VERZIJA).then(c => c.put(e.request, kopija)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
