/* 救救小鸡 PWA：联网优先，断网用应用壳缓存。离线也能继续玩。 */
const CACHE = 'save-the-chick-v17-shell-1';
const SHELL = [
  './',
  './index.html',
  './styles.css?v=17',
  './generator.js?v=17',
  './art.js?v=17',
  './i18n-data.js?v=17',
  './i18n.js?v=17',
  './game.js?v=17',
  './favicon.svg',
  './manifest.webmanifest',
  './install.html',
  './pwa-icon-192.png',
  './pwa-icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((key) => key.startsWith('save-the-chick-') && key !== CACHE).map((key) => caches.delete(key))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request).then((res) => {
      if (res.ok && new URL(event.request.url).origin === location.origin) {
        const copy = res.clone();
        caches.open(CACHE).then((cache) => cache.put(event.request, copy)).catch(() => {});
      }
      return res;
    }).catch(() => {
      return caches.match(event.request).then((hit) => {
        if (hit) return hit;
        if (event.request.mode === 'navigate') return caches.match('./index.html');
        return Response.error();
      });
    })
  );
});
