// 저장해 둔 화면을 먼저 보여 주고, 인터넷이 되면 뒤에서 새 버전으로 갱신
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const update = fetch(e.request.url, { cache: 'no-cache' }).then(async res => {
    if (res.ok) await (await caches.open('fishingcam')).put(e.request.url, res.clone());
    return res;
  });
  e.respondWith(caches.match(e.request.url).then(hit => hit || update));
  e.waitUntil(update.catch(() => {}));
});
