// CHECK LINE: <b>&amp;&lt; */ /* ok
/* =========================================================
   Market AFG — sw.js  (Service Worker / PWA)
   · شیل (HTML, CSS, JS): لومړی شبکه، که نه وه → کیش
   · د اعلانونو عامه معلومات (Supabase REST): لومړی شبکه → کیش
   · عکسونه (Supabase Storage): لومړی کیش (تر ۱۲۰ عکسونو)
   · فونټونه / آیکونونه (CDN): کیش + په شا کې تازه کول
   · آفلاین: پخوا لیدل شوې پاڼې؛ که نه وې → offline.html
   · هیڅکله نه کیشېږي: ننوتل (auth)، د کاروونکي شخصي معلومات، POST/PATCH/DELETE
   د بدلون پر مهال یوازې VERSION زیات کړه (v1 → v2)
   ========================================================= */
'use strict';

const VERSION = 'v1';
const PREFIX  = 'marketafg-';
const SHELL   = PREFIX + 'shell-'  + VERSION;
const STATIC  = PREFIX + 'static-' + VERSION;
const IMAGES  = PREFIX + 'images-' + VERSION;
const API     = PREFIX + 'api-'    + VERSION;
const KEEP    = [SHELL, STATIC, IMAGES, API];

const OFFLINE  = './offline.html';
const PRECACHE = [
  './', './index.html', './offline.html', './legal.html',
  './manifest.json', './logo.svg', './icon-192.png', './icon-512.png',
  './css/style.css',
  './js/i18n.js', './js/data.js', './js/db.js', './js/app.js',
  './js/auth.js', './js/post.js', './js/myads.js', './js/legal.js', './js/pwa.js'
];
const STATIC_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdnjs.cloudflare.com'];
const MAX_IMAGES = 120;
const MAX_API    = 40;

/* ---------- 1. Install: د شیل مخکینی کیش (که یو فایل نه و، نور بیا هم کیشېږي) ---------- */
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL)
      .then((cache) => Promise.all(PRECACHE.map((url) =>
        cache.add(new Request(url, { cache: 'reload' })).catch(() => null))))
      .then(() => self.skipWaiting())
  );
});

/* ---------- 2. Activate: زاړه کیشونه پاکول ---------- */
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k.indexOf(PREFIX) === 0 && KEEP.indexOf(k) < 0).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

/* ---------- 3. Helpers ---------- */
const cacheable = (res) => !!res && (res.ok || res.type === 'opaque');
const bg = (event, p) => { try { event.waitUntil(p); } catch (e) { /* ignore */ } };

async function trim(cache, max) {
  const keys = await cache.keys();
  if (keys.length <= max) return;
  await Promise.all(keys.slice(0, keys.length - max).map((k) => cache.delete(k)));
}
async function put(cacheName, key, res, max) {
  try {
    const cache = await caches.open(cacheName);
    await cache.put(key, res);
    if (max) await trim(cache, max);
  } catch (e) { /* quota or similar – ignore */ }
}
async function fromCache(cacheName, key, opts) {
  const cache = await caches.open(cacheName);
  return cache.match(key, Object.assign({ ignoreVary: true }, opts || {}));
}

/* ---------- 4. Strategies ---------- */
// لومړی شبکه؛ که ونه شوه → کیش (شیل + عامه API)
async function networkFirst(event, cacheName, max) {
  const req = event.request;
  try {
    const res = await fetch(req);
    if (res && res.ok && res.type !== 'opaque') bg(event, put(cacheName, req.url, res.clone(), max));
    return res;
  } catch (e) {
    const hit = await fromCache(cacheName, req.url);
    if (hit) return hit;
    throw e;
  }
}

// لومړی کیش؛ که نه و → شبکه (عکسونه – د کیش ځای سپمولو لپاره د CORS له لارې)
async function cacheFirstImage(event) {
  const req = event.request;
  const hit = await fromCache(IMAGES, req.url);
  if (hit) return hit;
  let res = null;
  try { res = await fetch(req.url, { mode: 'cors', credentials: 'omit' }); } catch (e) { res = null; }
  if (res) {
    if (res.ok) bg(event, put(IMAGES, req.url, res.clone(), MAX_IMAGES));
    return res;
  }
  try {
    res = await fetch(req);
    if (cacheable(res)) bg(event, put(IMAGES, req.url, res.clone(), MAX_IMAGES));
    return res;
  } catch (e) {
    return Response.error();
  }
}

// کیش سمدستي + په شا کې تازه کول (فونټونه، آیکونونه)
async function staleWhileRevalidate(event) {
  const req = event.request;
  const hit = await fromCache(STATIC, req.url);
  const network = fetch(req).then((res) => {
    if (cacheable(res)) bg(event, put(STATIC, req.url, res.clone()));
    return res;
  }).catch(() => null);
  if (hit) { bg(event, network); return hit; }
  const res = await network;
  return res || Response.error();
}

// د پاڼو خلاصول (navigation)
async function handleNavigate(event) {
  const req = event.request;
  try {
    const res = await fetch(req);
    if (res && res.ok && res.type === 'basic') bg(event, put(SHELL, req.url, res.clone()));
    return res;
  } catch (e) {
    const path = new URL(req.url).pathname;
    const hit = await fromCache(SHELL, req.url, { ignoreSearch: true })
      || (/\/(index\.html)?$/.test(path) ? await fromCache(SHELL, './index.html') : null)
      || await fromCache(SHELL, OFFLINE);
    return hit || Response.error();
  }
}

/* ---------- 5. Fetch router ---------- */
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;                              // POST / PATCH / DELETE → عادي شبکه
  const url = new URL(req.url);
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return;
  if (req.headers.get('range')) return;

  if (req.mode === 'navigate') { event.respondWith(handleNavigate(event)); return; }

  if (url.origin === self.location.origin) {                     // HTML, CSS, JS, آیکونونه
    event.respondWith(networkFirst(event, SHELL));
    return;
  }

  if (/\.supabase\.co$/.test(url.hostname)) {
    if (url.pathname.indexOf('/storage/v1/') === 0) { event.respondWith(cacheFirstImage(event)); return; }
    if (url.pathname.indexOf('/rest/v1/') === 0) {
      const auth = req.headers.get('authorization') || '';
      if (/bearer\s+eyJ/i.test(auth)) return;                      // د ننوتلي کاروونکي شخصي معلومات → یوازې شبکه
      event.respondWith(networkFirst(event, API, MAX_API));
      return;
    }
    return;                                                      // auth/v1 او نور → هیڅکله نه کیشېږي
  }

  if (STATIC_HOSTS.indexOf(url.hostname) >= 0) { event.respondWith(staleWhileRevalidate(event)); return; }
  if (req.destination === 'image') { event.respondWith(cacheFirstImage(event)); return; }
});
