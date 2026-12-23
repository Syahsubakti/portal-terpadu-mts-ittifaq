// =========================================================================
// SERVICE WORKER TERPADU PORTAL MTs ITTIFAQ PINGGIR
// 1. Proteksi Offline Elegan (Menampilkan ./offline.html, tanpa URL GitHub)
// 2. Notifikasi Layar Kunci FCM Web Push (iPhone PWA & Browser)
// =========================================================================
const CACHE_OFFLINE_NAME = 'mti-portal-offline-v3';
const OFFLINE_PAGE_URL   = './offline.html';

self.addEventListener('install', function(event) {
  event.waitUntil(
    caches.open(CACHE_OFFLINE_NAME).then(function(cache) {
      return cache.add(new Request(OFFLINE_PAGE_URL, { cache: 'reload' }));
    }).catch(function() {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', function(event) {
  event.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(
        keys.filter(function(k) {
          return k.indexOf('mti-portal-offline-') === 0 && k !== CACHE_OFFLINE_NAME;
        }).map(function(k) {
          return caches.delete(k);
        })
      );
    }).then(function() {
      return self.clients.claim();
    })
  );
});

// Tangkap navigasi halaman (index.html, guru.html, soal-guru.html, bendahara.html, dll)
// Strategi: Network-First -> bila internet terputus, langsung tampilkan offline.html dari cache
self.addEventListener('fetch', function(event) {
  if (event.request.mode !== 'navigate') return;
  event.respondWith(
    fetch(event.request).catch(function() {
      return caches.match(OFFLINE_PAGE_URL).then(function(cachedResp) {
        if (cachedResp) return cachedResp;
        return new Response(
          '<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Koneksi Terputus</title></head><body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#022c22;color:#fde047;font-family:sans-serif;text-align:center;padding:24px;"><div><h2 style="margin:0 0 8px;">Koneksi Internet Terputus</h2><p style="color:#d1fae5;font-size:14px;">Periksa jaringan internet lalu muat ulang halaman.</p><button onclick="location.reload()" style="margin-top:12px;padding:10px 18px;border:none;border-radius:12px;background:#fbbf24;color:#022c22;font-weight:800;">Muat Ulang</button></div></body></html>',
          { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
        );
      });
    })
  );
});

// ================= FIREBASE CLOUD MESSAGING (WEB PUSH) =================
try {
  importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
  importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

  if (typeof firebase !== 'undefined') {
    if (!firebase.apps.length) {
      firebase.initializeApp({
        apiKey:            'AIzaSyBpHEuCI-GbkUBUW6u_bnIDECC7G-ho1Ik',
        authDomain:        'portal-mts-ittifaq.firebaseapp.com',
        projectId:         'portal-mts-ittifaq',
        storageBucket:     'portal-mts-ittifaq.firebasestorage.app',
        messagingSenderId: '302775794829',
        appId:             '1:302775794829:web:ab5f55e04f4f1c6156f6c4'
      });
    }

    const messaging = firebase.messaging();
    messaging.onBackgroundMessage(function(payload) {
      const notif = (payload && payload.notification) || {};
      const data  = (payload && payload.data) || {};
      const title = notif.title || data.title || 'Portal MTs ITTIFAQ';
      const body  = notif.body  || data.body  || 'Ada informasi baru dari madrasah.';
      const targetUrl = data.url || './index.html';

      self.registration.showNotification(title, {
        body: body,
        icon: 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiinZgP26QrDO8D4RLHCVqPZlmdYjYqT5RfQgqvO1L5mX-RimWy_XLw1GHe07yy-rgVh7qYvClEydC1F7OE6XYD0dXHAvwKhH8goaTcLi19zQZXxWUqIdBbc3VPXABsNOQGnCKkrlMw8Hu-aks8W9I5x6NmHx5-jY5SCx_h_16M5CCtsR_r0lClbcL3Dwe4/s192/Logo%20Ittifaq.png',
        badge: 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiinZgP26QrDO8D4RLHCVqPZlmdYjYqT5RfQgqvO1L5mX-RimWy_XLw1GHe07yy-rgVh7qYvClEydC1F7OE6XYD0dXHAvwKhH8goaTcLi19zQZXxWUqIdBbc3VPXABsNOQGnCKkrlMw8Hu-aks8W9I5x6NmHx5-jY5SCx_h_16M5CCtsR_r0lClbcL3Dwe4/s192/Logo%20Ittifaq.png',
        data: { url: targetUrl }
      });
    });
  }
} catch (err) {
  // Tetap aman saat Service Worker dijalankan dalam kondisi offline
}

self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  const targetUrl = (event.notification && event.notification.data && event.notification.data.url) || './index.html';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(clientList) {
      for (let i = 0; i < clientList.length; i++) {
        const c = clientList[i];
        if ('focus' in c) return c.focus();
      }
      if (clients.openWindow) return clients.openWindow(targetUrl);
    })
  );
});
