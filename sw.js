/* Klipzo Studio service worker v75
   Muhammad: ye file index.html ke sath GitHub repo root mein upload karna zaroori hai.
   Har nayi version par neeche VERSION number barha dein (v76, v77...) taake users ko
   foran naya version mile, bar bar refresh na karna pare. */
const VERSION = 'klipzo-v120';
const CORE = ['./', './index.html', './story3d.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => cache.addAll(CORE).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // external: browser/internet handles it

  const isPage = req.mode === 'navigate' ||
    url.pathname.endsWith('/') || url.pathname.endsWith('index.html') ||
    url.pathname.endsWith('story3d.html');

  if (isPage) {
    // Network-first for the app page: new features appear immediately when online.
    event.respondWith(
      fetch(req, { cache: 'no-store' })
        .then((res) => {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('./index.html')))
    );
    return;
  }

  // Other same-origin files: stale-while-revalidate.
  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});

// --- Firebase Cloud Messaging (push, app band ho tab bhi) ---
try {
  importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
  importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
  firebase.initializeApp({apiKey:"AIzaSyAZm9p45A8N2i4EecfZjTf5Vqptyl7LLUE",authDomain:"sajid-studio-2bf8e.firebaseapp.com",projectId:"sajid-studio-2bf8e",storageBucket:"sajid-studio-2bf8e.firebasestorage.app",messagingSenderId:"529805997408",appId:"1:529805997408:web:2495516c963a2a6bf5da05"});
  const messaging = firebase.messaging();
  messaging.onBackgroundMessage((payload) => {
    const n = payload.notification || payload.data || {};
    let link = (payload.fcmOptions && payload.fcmOptions.link) || (payload.data && payload.data.url) || './';
    try { if (new URL(link, self.location.href).origin !== self.location.origin) link = './'; } catch (e) { link = './'; }
    self.registration.showNotification(n.title || 'Klipzo Studio', {
      body: n.body || '', icon: 'icon-192.png', badge: 'icon-192.png', data: { url: link }
    });
  });
} catch (e) { /* push unavailable, cache logic still works */ }

self.addEventListener('push', (event) => {
  // Fallback for data-only pushes not handled above
  if (!event.data) return;
  let p = {};
  try { p = event.data.json(); } catch (e) { return; }
  if (p.notification) return; // FCM background handler already shows it
  const d = p.data || {};
  if (!d.title && !d.body) return;
  event.waitUntil(self.registration.showNotification(d.title || 'Klipzo Studio', {
    body: d.body || '', icon: 'icon-192.png', badge: 'icon-192.png', data: { url: d.url || './' }
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL((event.notification.data && event.notification.data.url) || './', self.location.href).href;
  event.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const c of list) {
      if ('focus' in c) { if (c.navigate) { try { c.navigate(url); } catch (e) {} } return c.focus(); }
    }
    return clients.openWindow(url);
  }));
});
