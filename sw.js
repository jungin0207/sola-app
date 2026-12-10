// SOLA 오프라인: 앱 화면은 저장해 두고, 기록 데이터(Firebase)는 건드리지 않아요.
const CACHE = 'sola-c4ff8312d2';
const BASE = '/sola-app/';
const SHELL = [BASE, BASE + 'manifest.webmanifest', BASE + 'icon-192.png', BASE + 'apple-touch-icon.png', "/sola-app/_expo/static/js/web/__expo-metro-runtime-6e3724ee93cf01d4fc4eda69f1d718fc.js", "/sola-app/_expo/static/js/web/__common-3f20197b7fec279452e2879773ea9973.js", "/sola-app/_expo/static/js/web/entry-80acfb595e629ef1bab4c469eb4dfae8.js"];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('sola-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  const font = /^(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net)$/.test(u.hostname);
  if (u.origin !== location.origin && !font) return; // Firebase 등은 그대로
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r, { cache: 'no-cache' }).then((res) => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then((k) => k.put(BASE, c)); } return res; }).catch(() => caches.match(BASE)));
    return;
  }
  e.respondWith(caches.match(r).then((hit) => hit || fetch(r).then((res) => { if (res.ok || res.type === 'opaque') { const c = res.clone(); caches.open(CACHE).then((k) => k.put(r, c)); } return res; })));
});
