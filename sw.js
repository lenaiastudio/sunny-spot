/* Service worker: aplikacja działa offline.
   Strategia: najpierw kopia z pamięci podręcznej, w tle pobranie nowej wersji.
   Po wdrożeniu zmian zwiększ numer w CACHE, żeby od razu usunąć stare pliki.
   Inne aplikacje z tego samego adresu (np. inne projekty na github.io) mają wspólną pamięć podręczną,
   dlatego usuwamy tylko własne, stare kopie z przedrostkiem PREFIX.
   Kopie z czasów pierwszej nazwy (przedrostek dobre-dni-) zostają celowo: dawna ikona na telefonie
   dalej się z nich otwiera, więc da się w niej zapisać kopię notatek i przenieść ją tutaj. */
const PREFIX = 'sunny-spot-';
const CACHE = PREFIX + 'v6';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './art.js',
  './wiedza.js',
  './app.js',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './img/powitanie.jpg',
  './img/pomoc-pies.jpg',
  './img/pomoc-kot.jpg',
  './img/tydzien-pies.jpg',
  './img/tydzien-kot.jpg',
  './img/wieczor-pies.jpg',
  './img/wieczor-kot.jpg',
  './img/weterynarz-pies.jpg',
  './img/weterynarz-kot.jpg',
];

// cache: 'reload' pobiera pliki prosto z serwera, z pominięciem pamięci HTTP przeglądarki.
// GitHub Pages pozwala trzymać pliki 10 minut, więc bez tego nowa wersja mogła zapisać stare pliki.
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(ASSETS.map(url => new Request(url, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== self.location.origin) return;

  const key = req.mode === 'navigate' ? './index.html' : req;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const cached = await cache.match(key, { ignoreSearch: req.mode === 'navigate' });
    const network = fetch(req)
      .then(res => {
        if (res.ok && res.type === 'basic') cache.put(key, res.clone());
        return res;
      })
      .catch(() => cached);
    if (cached) {
      e.waitUntil(network.catch(() => {}));
      return cached;
    }
    return network;
  }));
});
