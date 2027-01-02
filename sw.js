const CACHE_NAME = 'dalsu-adventure-v4.6';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './art/harong.webp',
  './art/logo.webp',
  './art/clinic.webp',
  './art/sunset.webp',
  './art/family.webp',
  './art/mimi.webp',
  './art/worlds.webp',
  './css/style.css?v=4.6',
  './art/village.webp',
  './icons/apple-touch-icon.png?v=4.6',
  './icons/icon-192.png?v=4.6',
  './icons/icon-512.png?v=4.6',
  './js/vector-icons.js?v=4.6',
  './js/data.js?v=4.6',
  './js/audio.js?v=4.6',
  './js/input.js?v=4.6',
  './js/dalsu-renderer.js?v=4.6',
  './js/story-art.js?v=4.6',
  './js/home-renderer.js?v=4.6',
  './js/world-art.js?v=4.6',
  './js/save-ui.js?v=4.6',
  './js/scenes-neighbors.js?v=4.6',
  './js/scenes-village.js?v=4.6',
  './js/scenes-home.js?v=4.6',
  './js/scenes-cooking.js?v=4.6',
  './js/scenes-worldmap.js?v=4.6',
  './js/scenes-gatekeeper.js?v=4.6',
  './js/scenes-adventure.js?v=4.6',
  './js/scenes-worlds-extra.js?v=4.6',
  './js/scenes-camping.js?v=4.6',
  './js/main.js?v=4.6'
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
  let reqUrl;
  try {
    reqUrl = new URL(event.request.url);
  } catch (e) {
    return;
  }
  // Strictly same-origin HTTP(S) only; never cache local /api/ endpoints
  if (reqUrl.origin !== self.location.origin) return;
  if (reqUrl.pathname.includes('/api/')) return;

  const isNav = event.request.mode === 'navigate';
  const fetchReq = isNav
    ? new Request(event.request, { cache: 'no-cache' })
    : event.request;

  event.respondWith(
    caches.match(event.request).then((cached) =>
      fetch(fetchReq)
        .then((res) => {
          // Only cache healthy HTTP 200 same-origin responses so errors never poison offline cache!
          if (res && res.ok && res.type === 'basic') {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
          }
          return res;
        })
        .catch(() => cached || (isNav ? caches.match('./index.html') : undefined))
    )
  );
});
