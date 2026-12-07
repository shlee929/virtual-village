// Offline support (PWA). Two caches, both filled by the page (src/offline.js):
//   vv-core   : everything except the 3DGS splats (~21 MB), saved automatically on the first online visit
//   vv-splats : the .sog splats (~141 MB), saved only when a teacher presses the save button
// The page and tour.json are asked from the network first, so a deploy shows up as soon as there is internet;
// every other file comes from the cache and is refreshed in the background.
const CORE = 'vv-core';
const SPLATS = 'vv-splats';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.endsWith('.sog')) {
    // not stored on the fly: 141 MB only goes to the device when someone asks for it
    e.respondWith(caches.match(req, { cacheName: SPLATS }).then((hit) => hit || fetch(req)));
  } else if (req.mode === 'navigate') {
    e.respondWith(networkFirst(req, url.origin + url.pathname, { ignoreSearch: true }));
  } else if (req.headers.has('range')) {
    e.respondWith(rangeFromCache(req));      // video: Safari plays only 206 answers
  } else if (url.pathname.endsWith('/tour.json')) {
    e.respondWith(networkFirst(req, req));
  } else {
    e.respondWith(cacheFirst(e, req));
  }
});

async function networkFirst(req, key, opts) {
  const cache = await caches.open(CORE);
  try {
    const res = await fetch(req);
    if (res.status === 200) await cache.put(key, res.clone());
    return res;
  } catch (err) {
    const hit = await cache.match(key, opts);
    if (hit) return hit;
    throw err;
  }
}

// The offline save stores a video whole; a player asks for parts of it (Range), so cut the asked part out.
async function rangeFromCache(req) {
  const hit = await caches.match(req.url, { cacheName: CORE });
  if (!hit) return fetch(req);
  const buf = await hit.arrayBuffer(), size = buf.byteLength;
  const [, a = '', b = ''] = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range')) || [];
  const start = a ? +a : Math.max(0, size - +b), end = a && b ? Math.min(+b, size - 1) : size - 1;
  if (start >= size) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  return new Response(buf.slice(start, end + 1), { status: 206, headers: {
    'Content-Type': hit.headers.get('Content-Type') || 'video/mp4', 'Content-Range': `bytes ${start}-${end}/${size}`,
    'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' } });
}

async function cacheFirst(e, req) {
  const cache = await caches.open(CORE);
  const hit = await cache.match(req);
  const net = fetch(req).then((res) => {
    if (res.status === 200) e.waitUntil(cache.put(req, res.clone()));   // 206 (range) answers cannot be stored
    return res;
  });
  if (!hit) return net;
  e.waitUntil(net.catch(() => {}));
  return hit;
}
