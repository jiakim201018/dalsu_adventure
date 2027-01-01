const CACHE_NAME = 'dalsu-adventure-v33';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/style.css',
  './icons/dalsu-icon.svg',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './js/data.js',
  './js/audio.js',
  './js/input.js',
  './js/dalsu-renderer.js',
  './js/home-renderer.js',
  './js/world-art.js',
  './js/save-ui.js',
  './js/scenes-neighbors.js',
  './js/scenes-village.js',
  './js/scenes-home.js',
  './js/scenes-cooking.js',
  './js/scenes-worldmap.js',
  './js/scenes-gatekeeper.js',
  './js/scenes-adventure.js',
  './js/scenes-worlds-extra.js',
  './js/scenes-camping.js',
  './js/main.js'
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
  event.respondWith(
    caches.match(event.request).then((cached) =>
      fetch(event.request)
        .then((res) => {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
          return res;
        })
        .catch(() => cached)
    )
  );
});
