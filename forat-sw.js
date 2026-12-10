self.addEventListener('push', event => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (_) { data = { body: event.data ? event.data.text() : '' }; }
  const title = data.title || 'فرات 🤍';
  const options = {
    body: data.body || 'حان وقت الذكر والدعاء.',
    icon: './forat-icon.png',
    badge: './forat-icon.png',
    tag: data.tag || 'forat-reminder',
    renotify: false,
    data: { url: data.url || 'https://ansamndal333-blip.github.io/forat-website/' }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  const target = event.notification.data?.url || 'https://ansamndal333-blip.github.io/forat-website/';
  event.waitUntil((async () => {
    const clientsList = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of clientsList) {
      if (client.url.startsWith(self.location.origin) && 'focus' in client) return client.focus();
    }
    if (clients.openWindow) return clients.openWindow(target);
  })());
});
