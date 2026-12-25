const FILES = ["./","assets/discord-AyTSVDhp.js","assets/index-Bfm-2m0C.js","assets/itch-BAPD81W4.js","assets/mobile-TeL5dS6t.js","assets/steam-sTFBqb5D.js","crt.json","icons/icon-180.png","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","index.html","manifest.webmanifest"];
const VERSION = '9af842328935';
const SCOPE = self.registration.scope;
const PREFIX = `rr:${SCOPE}:`, CACHE = PREFIX + VERSION, ASSETS = new URL('assets/', SCOPE).href;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

function keep(key, res) {
  if (res.ok) {
    const copy = res.clone();
    caches.open(CACHE).then((c) => c.put(key, copy));
  }
  return res;
}

const cached = (key, res) => caches.match(key, { ignoreSearch: true }).then((hit) => hit || res || Response.error());

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(SCOPE)) return;
  if (req.url.startsWith(ASSETS)) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => keep(req, res))));
    return;
  }
  const key = req.mode === 'navigate' ? SCOPE : req;
  e.respondWith(fetch(req).then((res) => (res.ok ? keep(key, res) : cached(key, res)), () => cached(key)));
});
