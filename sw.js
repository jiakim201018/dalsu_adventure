const CACHE_NAME = 'dalsu-adventure-v4.9';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './art/sunset.webp',
  './art/worlds.webp',
  './css/style.css?v=4.9',
  './icons/apple-touch-icon.png?v=4.9',
  './icons/icon-192.png?v=4.9',
  './icons/icon-512.png?v=4.9',
  './js/vector-icons.js?v=4.9',
  './js/art-style.js?v=4.9',
  './js/data.js?v=4.9',
  './js/audio.js?v=4.9',
  './js/input.js?v=4.9',
  './js/dalsu-renderer.js?v=4.9',
  './js/story-art.js?v=4.9',
  './js/home-renderer.js?v=4.9',
  './js/world-art.js?v=4.9',
  './js/save-ui.js?v=4.9',
  './js/scenes-neighbors.js?v=4.9',
  './js/scenes-village.js?v=4.9',
  './js/scenes-home.js?v=4.9',
  './js/scenes-cooking.js?v=4.9',
  './js/scenes-worldmap.js?v=4.9',
  './js/scenes-gatekeeper.js?v=4.9',
  './js/journeys.js?v=4.9',
  './js/scenes-adventure.js?v=4.9',
  './js/scenes-worlds-extra.js?v=4.9',
  './js/scenes-camping.js?v=4.9',
  './js/main.js?v=4.9'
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
