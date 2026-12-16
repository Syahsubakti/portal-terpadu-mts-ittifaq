// Service Worker Web Push FCM - Portal Terpadu MTs ITTIFAQ Pinggir
// Letakkan berkas ini di folder utama (root) repositori GitHub Pages sejajar dengan index.html
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

const firebaseConfig = {
  apiKey: "AIzaSyBpHEuCI-GbkUBUW6u_bnIDECC7G-ho1Ik",
  authDomain: "portal-mts-ittifaq.firebaseapp.com",
  projectId: "portal-mts-ittifaq",
  storageBucket: "portal-mts-ittifaq.firebasestorage.app",
  messagingSenderId: "302775794829",
  appId: "1:302775794829:web:ab5f55e04f4f1c6156f6c4"
};

const LOGO_MADRASAH = 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiinZgP26QrDO8D4RLHCVqPZlmdYjYqT5RfQgqvO1L5mX-RimWy_XLw1GHe07yy-rgVh7qYvClEydC1F7OE6XYD0dXHAvwKhH8goaTcLi19zQZXxWUqIdBbc3VPXABsNOQGnCKkrlMw8Hu-aks8W9I5x6NmHx5-jY5SCx_h_16M5CCtsR_r0lClbcL3Dwe4/w214-h214/Logo%20Ittifaq.png';

if (FIREBASE_WEB_CONFIG.apiKey && FIREBASE_WEB_CONFIG.apiKey.indexOf('TEMPEL_') === -1) {
  try {
    firebase.initializeApp(FIREBASE_WEB_CONFIG);
    const messaging = firebase.messaging();
    messaging.onBackgroundMessage(function(payload) {
      const data = (payload && payload.data) || {};
      const notif = (payload && payload.notification) || {};
      const title = notif.title || data.title || 'Portal MTs ITTIFAQ';
      const body  = notif.body  || data.body  || 'Ada informasi terbaru dari madrasah.';
      const targetUrl = data.url || './index.html';

      self.registration.showNotification(title, {
        body: body,
        icon: LOGO_MADRASAH,
        badge: LOGO_MADRASAH,
        data: { url: targetUrl }
      });
    });
  } catch (err) {}
}

self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  const targetUrl = (event.notification && event.notification.data && event.notification.data.url) || './index.html';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(list) {
      for (let i = 0; i < list.length; i++) {
        const c = list[i];
        if (c.url && c.url.indexOf('portal-terpadu-mts-ittifaq') > -1 && 'focus' in c) {
          c.navigate(targetUrl);
          return c.focus();
        }
      }
      if (clients.openWindow) return clients.openWindow(targetUrl);
    })
  );
});
