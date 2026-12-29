/*
  Mokib 313 Service Worker — Offline PWA for Najaf–Karbala Walk
  Caches the pages, styles and local libraries so pilgrims can use the app
  even when mobile internet drops during the Arbaeen walk.

  Paths are relative to the service worker so the app also works when it is
  hosted from a sub-folder (for example a GitHub Pages project site).
*/

const CACHE_NAME = 'mokib313-pwa-v2';
const urlsToCache = [
  './',
  './index.html',
  './donate.html',
  './join.html',
  './shajra.html',
  './manifest.json',
  './favicon.svg',
  './style.css',
  './vendor/qrcode.min.js',
  './vendor/html2canvas.min.js'
];

// Install: cache each asset independently so one missing optional file cannot
// prevent the whole service worker from installing.
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => Promise.all(
        urlsToCache.map(url => cache.add(url).catch(() => undefined))
      ))
      .then(() => self.skipWaiting())
  );
});

// Activate: remove caches from older versions and take control of open pages.
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(cacheNames => Promise.all(
        cacheNames
          .filter(name => name !== CACHE_NAME)
          .map(name => caches.delete(name))
      ))
      .then(() => self.clients.claim())
  );
});

// Fetch: serve a cached copy when available and refresh it in the background.
// Only same-origin GET requests are handled, so API/CDN calls stay untouched.
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const requestUrl = new URL(request.url);
  if (requestUrl.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(request).then(cachedResponse => {
      const networkResponse = fetch(request)
        .then(response => {
          if (response && response.status === 200 && response.type === 'basic') {
            const responseToCache = response.clone();
            caches.open(CACHE_NAME)
              .then(cache => cache.put(request, responseToCache))
              .catch(() => undefined);
          }
          return response;
        })
        .catch(() => cachedResponse || new Response(
          'You are offline and this page has not been cached yet.',
          {
            status: 503,
            statusText: 'Offline',
            headers: { 'Content-Type': 'text/plain; charset=utf-8' }
          }
        ));

      return cachedResponse || networkResponse;
    })
  );
});
