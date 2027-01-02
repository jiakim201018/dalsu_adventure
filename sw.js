const CACHE_NAME = 'dalsu-adventure-v5.0';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './art/cloth.webp',
  './art/houses.webp',
  './art/room.webp',
  './art/keepsakes.webp',
  './art/cover.webp',
  './art/jacket.webp',
  './art/bed.webp',
  './art/wish.webp',
  './art/sleep.webp',
  './art/hello.webp',
  './art/portal.webp',
  './art/valley.webp',
  './art/spark.webp',
  './art/race.webp',
  './art/soar.webp',
  './art/snow.webp',
  './art/flurry.webp',
  './art/crossing.webp',
  './art/reunion.webp',
  './art/sunset.webp',
  './art/embrace.webp',
  './art/dawn.webp',
  './art/worlds.webp',
  './css/style.css?v=5.0',
  './icons/apple-touch-icon.png?v=5.0',
  './icons/icon-192.png?v=5.0',
  './icons/icon-512.png?v=5.0',
  './js/vector-icons.js?v=5.0',
  './js/art-style.js?v=5.0',
  './js/picture-book.js?v=5.0',
  './js/data.js?v=5.0',
  './js/audio.js?v=5.0',
  './js/input.js?v=5.0',
  './js/dalsu-renderer.js?v=5.0',
  './js/story-art.js?v=5.0',
  './js/home-renderer.js?v=5.0',
  './js/world-art.js?v=5.0',
  './js/save-ui.js?v=5.0',
  './js/scenes-neighbors.js?v=5.0',
  './js/scenes-village.js?v=5.0',
  './js/scenes-home.js?v=5.0',
  './js/scenes-cooking.js?v=5.0',
  './js/scenes-worldmap.js?v=5.0',
  './js/scenes-gatekeeper.js?v=5.0',
  './js/journeys.js?v=5.0',
  './js/scenes-adventure.js?v=5.0',
  './js/scenes-worlds-extra.js?v=5.0',
  './js/scenes-camping.js?v=5.0',
  './js/main.js?v=5.0'
];

// Publish a complete version atomically. A waiting worker takes over after old tabs close.
const urls = new Set(ASSETS.map(name => new URL(name, self.location.href).href));
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(ASSETS.map(name => new Request(name, {cache:'reload'})));
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('dalsu-adventure-') && key !== CACHE_NAME) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const {request} = event;
  if (request.method !== 'GET' || !urls.has(request.url)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    return (await cache.match(request)) || fetch(request);
  })());
});
