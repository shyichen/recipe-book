// 极速秒开离线缓存 Service Worker（Stale-While-Revalidate：本地缓存毫秒级秒出 + 后台静默热更新）
const CACHE = 'recipe-book-v5';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/app.css',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './js/app.js',
  './js/db.js',
  './js/store.js',
  './js/ui.js',
  './js/picker.js',
  './js/qr.js',
  './js/sync.js',
  './js/data/ingredients.js',
  './js/data/ing-icons.js',
  './js/data/recipes.js',
  './js/data/illustrations.js',
  './js/views/list.js',
  './js/views/detail.js',
  './js/views/edit.js',
  './js/views/cook.js',
  './js/views/search.js',
  './js/views/more.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;

  // 缓存优先秒出（消除跨洋打开延迟），同时后台拉取最新版更新缓存
  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = (await cache.match(e.request)) || (await cache.match(e.request, { ignoreSearch: true }));
      const netFetch = fetch(e.request)
        .then((res) => {
          if (res && res.ok) cache.put(e.request, res.clone());
          return res;
        })
        .catch(() => null);
      return cached || (await netFetch) || cache.match('./index.html');
    })
  );
});
