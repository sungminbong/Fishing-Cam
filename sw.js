const CACHE = 'wide-blackbox-v65';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon.png', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// 통신이 되면 새 버전을 받고, 안 되거나 2.5초 넘게 걸리면 저장해 둔 앱으로 바로 연다.
// 바다처럼 통신이 끊긴 곳에서도 설치된 앱이 그대로 동작하게 하기 위한 방식이다.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(e.request, { ignoreSearch: true })
      || (e.request.mode === 'navigate' ? await cache.match('./index.html') : null);
    const network = fetch(e.request).then((res) => {
      if (res && res.ok) cache.put(e.request, res.clone());
      return res;
    });
    if (!cached) return network;
    return Promise.race([
      network,
      new Promise((resolve) => setTimeout(() => resolve(cached), 2500))
    ]).catch(() => cached);
  })());
});
