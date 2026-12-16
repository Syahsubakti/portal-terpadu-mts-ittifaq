// Service Worker Web Push FCM (Native murni - ringan & bebas galat evaluasi)
// Letakkan di folder utama (root) repositori GitHub Pages dengan nama persis: firebase-messaging-sw.js

var LOGO_MADRASAH = 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiinZgP26QrDO8D4RLHCVqPZlmdYjYqT5RfQgqvO1L5mX-RimWy_XLw1GHe07yy-rgVh7qYvClEydC1F7OE6XYD0dXHAvwKhH8goaTcLi19zQZXxWUqIdBbc3VPXABsNOQGnCKkrlMw8Hu-aks8W9I5x6NmHx5-jY5SCx_h_16M5CCtsR_r0lClbcL3Dwe4/w214-h214/Logo%20Ittifaq.png';

self.addEventListener('install', function() {
  self.skipWaiting();
});

self.addEventListener('activate', function(event) {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', function(event) {
  var payload = {};
  if (event.data) {
    try {
      payload = event.data.json();
    } catch (e) {
      payload = { notification: { title: 'Portal MTs ITTIFAQ', body: event.data.text() } };
    }
  }

  var notif = payload.notification || {};
  var data  = payload.data || {};
  var title = notif.title || data.title || 'Portal MTs ITTIFAQ';
  var body  = notif.body  || data.body  || 'Ada informasi terbaru dari madrasah.';
  var targetUrl = (payload.fcmOptions && payload.fcmOptions.link) || data.url || './index.html';

  event.waitUntil(
    self.registration.showNotification(title, {
      body: body,
      icon: LOGO_MADRASAH,
      badge: LOGO_MADRASAH,
      vibrate: [200, 100, 200],
      data: { url: targetUrl }
    })
  );
});

self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  var targetUrl = (event.notification && event.notification.data && event.notification.data.url) || './index.html';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(list) {
      for (var i = 0; i < list.length; i++) {
        var c = list[i];
        if (c.url && c.url.indexOf('portal-terpadu-mts-ittifaq') > -1 && 'focus' in c) {
          if (typeof c.navigate === 'function') {
            c.navigate(targetUrl);
          }
          return c.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
