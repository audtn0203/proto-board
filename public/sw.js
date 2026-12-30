// 앱 파일만 저장해 둔다. 배당과 부상 정보는 저장하지 않아 옛 정보가 새 정보처럼 보일 일이 없다.
const CACHE = 'app-v32';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'core.js', 'analysis.js', 'best.js', 'champ.js', 'colors.js', 'espn.js', 'injuries.js', 'install.js', 'live.js', 'players.js', 'predict.js', 'recent.js', 'scorers.js', 'slip.js', 'squad.js', 'teams.js', 'world.js', 'manifest.webmanifest', 'icon-192.png'];
const FONTS = 'fonts';
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
// 같은 주소를 쓰는 다른 앱의 저장분은 건드리지 않고, 이 앱의 옛 버전만 지운다
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('app-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  // 글꼴은 거의 바뀌지 않으므로 한 번 받은 것을 계속 쓴다. 신호가 없어도 같은 모양으로 열린다
  if (/^https:\/\/fonts\.(googleapis|gstatic)\.com$/.test(url.origin)) {
    e.respondWith(caches.open(FONTS).then(async (c) => { const hit = await c.match(e.request); if (hit) return hit; const r = await fetch(e.request); if (r.ok || r.type === 'opaque') e.waitUntil(c.put(e.request, r.clone())); return r; }));
    return;
  }
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.includes('/api/')) return;
  const net = fetch(url.href, { cache: 'no-cache' }).then((r) => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copy))); }
    return r;
  });
  // 신호가 약해 4초 안에 못 받으면 저장해 둔 같은 버전의 파일로 먼저 연다
  const slow = new Promise((ok) => { setTimeout(ok, 4000); }).then(() => caches.match(e.request.mode === 'navigate' ? './' : e.request)).then((r) => r ?? net);
  e.respondWith(Promise.race([net, slow]).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
