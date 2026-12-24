// 앱 파일만 저장해 둔다. 배당과 부상 정보는 저장하지 않아 옛 정보가 새 정보처럼 보일 일이 없다.
const CACHE = 'app-v18';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'core.js', 'analysis.js', 'colors.js', 'espn.js', 'injuries.js', 'players.js', 'predict.js', 'recent.js', 'slip.js', 'teams.js', 'manifest.webmanifest', 'icon-192.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.includes('/api/')) return;
  e.respondWith(fetch(url.href, { cache: 'no-cache' }).then((r) => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copy))); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
