const V = 'minha-lista-v20';
const IMG = 'minha-lista-capas';
const FONTS = 'minha-lista-fontes';
const SHELL = ['./', './index.html', './app.css', './app.js', './manifest.webmanifest', './icon-v2-192.png', './icon-v2-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => ![V, IMG, FONTS].includes(k)).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const cacheFirst = (name, req) => caches.open(name).then(async c => {
  const hit = await c.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok || res.type === 'opaque') c.put(req, res.clone());
  return res;
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Fontes dos temas: guarda no aparelho para os 3 temas abrirem sem internet
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(cacheFirst(FONTS, req).catch(() => fetch(req)));
    return;
  }

  // Capas
  if (req.destination === 'image' && url.origin !== location.origin) {
    e.respondWith(cacheFirst(IMG, req).catch(() => fetch(req)));
    return;
  }

  // Arquivos do próprio app: tenta a versão nova, cai no cache sem internet
  if (url.origin === location.origin) {
    e.respondWith(fetch(req, {cache: 'no-cache'}).then(res => {
      if (!url.search) { const copy = res.clone(); caches.open(V).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
  }
});
