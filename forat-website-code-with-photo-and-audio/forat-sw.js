/* Forat PWA + Web Push service worker. */
const FORAT_CACHE = 'forat-shell-v4';
self.addEventListener('install', event => {
  event.waitUntil(caches.open(FORAT_CACHE).then(cache => cache.addAll(['./','./assets/forat-background.webp','./assets/forat-image-2.webp','./assets/forat-image-3.webp','./assets/forat-story.mp3','./assets/forat-icon.png','./assets/icon-192.png','./assets/icon-512.webp']).catch(()=>cache.add('./'))).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil(Promise.all([self.clients.claim(), caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('forat-shell-') && k !== FORAT_CACHE).map(k => caches.delete(k))))]));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(response => { const copy=response.clone(); caches.open(FORAT_CACHE).then(cache=>cache.put('./',copy)); return response; }).catch(() => caches.match('./')));
    return;
  }
  if (new URL(request.url).pathname.includes('/assets/')) {
    event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => { if(response.ok){const copy=response.clone();caches.open(FORAT_CACHE).then(cache=>cache.put(request,copy));} return response; })));
  }
});
self.addEventListener('push', event => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (_) { data = { body: event.data ? event.data.text() : '' }; }
  const title = data.title || 'فرات 🤍';
  const options = { body: data.body || data.message || 'تذكير لطيف من موقع فرات.', icon: './assets/icon-192.png', badge: './assets/icon-192.png', tag: data.tag || 'forat-reminder', renotify: false, data: { url: data.url || './' }, dir: 'rtl', lang: 'ar' };
  event.waitUntil(self.registration.showNotification(title, options));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  const target = new URL(event.notification.data && event.notification.data.url || './', self.location.origin).href;
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clients => {
    for (const client of clients) { if ('focus' in client) { client.navigate(target); return client.focus(); } }
    if (self.clients.openWindow) return self.clients.openWindow(target);
  }));
});
