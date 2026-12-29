/*
  Mokib 313 Service Worker — Offline PWA for Najaf–Karbala Walk
  Caches all HTML pages, config, CSS, and JS so pilgrims can use the app
  even when mobile internet drops during the Arbaeen walk.
*/

const CACHE_NAME = 'mokib313-pwa-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/donate.html',
  '/join.html',
  '/shajra.html',
  '/config.js',
  '/style.css',
  '/app.js'
];

// Install the service worker and cache all files
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
      .then(() => self.skipWaiting())
  );
});

// Activate the service worker and remove old caches
self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cache => {
          if (cacheWhitelist.indexOf(cache) === -1) {
            return caches.delete(cache);
          }
        })
      );
    })
  );
});

// Fetch: serve cached first, fall back to network
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Cache hit — return it
        if (response) {
          return response;
        }

        // Clone the request because we can only consume a stream once
        const fetchRequest = event.request.clone();

        return fetch(fetchRequest).then(response => {
          // Check if we received a valid response
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }

          // Clone the response because we can only consume a stream once
          const responseToCache = response.clone();

          caches.open(CACHE_NAME)
            .then(cache => cache.put(event.request, responseToCache));

          return response;
        });
      })
    );
});