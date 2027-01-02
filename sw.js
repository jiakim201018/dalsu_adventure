const CACHE_NAME = 'dalsu-adventure-v2.4';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/style.css?v=2.4',
  './icons/dalsu-icon.svg',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './js/data.js?v=2.4',
  './js/audio.js?v=2.4',
  './js/input.js?v=2.4',
  './js/dalsu-renderer.js?v=2.4',
  './js/home-renderer.js?v=2.4',
  './js/world-art.js?v=2.4',
  './js/save-ui.js?v=2.4',
  './js/scenes-neighbors.js?v=2.4',
  './js/scenes-village.js?v=2.4',
  './js/scenes-home.js?v=2.4',
  './js/scenes-cooking.js?v=2.4',
  './js/scenes-worldmap.js?v=2.4',
  './js/scenes-gatekeeper.js?v=2.4',
  './js/scenes-adventure.js?v=2.4',
  './js/scenes-worlds-extra.js?v=2.4',
  './js/scenes-camping.js?v=2.4',
  './js/main.js?v=2.4'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const fetchReq = event.request.mode === 'navigate'
    ? new Request(event.request, { cache: 'no-cache' })
    : event.request;
  event.respondWith(
    caches.match(event.request).then((cached) =>
      fetch(fetchReq)
        .then((res) => {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
          return res;
        })
        .catch(() => cached)
    )
  );
});
