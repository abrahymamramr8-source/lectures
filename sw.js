/* ==========================================================
   Sketch — Service Worker
   بيحفظ صفحات الموقع عشان تشتغل من غير نت، وبيجيب الجديد
   من الشبكة أول ما تكون موجودة.
   لو غيّرت الملفات بشكل كبير، غيّر VERSION تحت عشان
   الكاش القديم يتمسح ويتحمّل الجديد.
   ========================================================== */

const VERSION = 'v2027-01-02-123';
const CORE_CACHE = 'thakirli-core-' + VERSION;
const RUNTIME_CACHE = 'thakirli-runtime-' + VERSION;

/* كل ملفات الموقع اللي بتتحفظ أول ما التطبيق يتثبت */
const CORE = [
  './',
  'index.html',
  'style.css',
  'pwa.js',
  'menu.js',
  'app.js',
  'counter.js',
  'plan.html',
  'quiz.html',
  'achievements.html',
  'tools.html',
  'favorites.html',
  'settings.html',
  'about.html',
  'subjects.html',
  'manifest.json',
  'agricultural-economics.html',
  'analytical-chemistry.html',
  'bank.html',
  'critical-thinking.html',
  'english.html',
  'explanation.html',
  'genetics.html',
  'genetics-sections.html',
  'insects.html',
  'insects-sections-explain.html',
  'insects-sections-key.html',
  'insects-sections-bank.html',
  'insects-sections-questions.js',
  'images/sections/s1-fig1.jpg',
  'images/sections/s1-fig2.jpg',
  'insects-bank.html',
  'insects-explain.html',
  'insects-key.html',
  'organic-chemistry.html',
  'organic-chemistry-sections.html',
  'plant-kingdom.html',
  'plant-kingdom-sections.html',
  'subject.html',
  'questions.js',
  'insects-questions.js',
  'images/insects/ch2-f1.jpg',
  'images/insects/ch2-f2.jpg',
  'images/insects/ch2-f3.jpg',
  'images/insects/ch2-f4.jpg',
  'images/insects/ch2-f5.jpg',
  'images/insects/ch2-f6.jpg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/maskable-192.png',
  'icons/maskable-512.png',
  'icons/apple-touch-icon.png'
];

const NET_TIMEOUT = 5000;

/* ---------- أدوات صغيرة ---------- */

// مفتاح الكاش: بنشيل الـ ?v=5 من روابط نفس الموقع عشان الملف يتحفظ مرة واحدة
function cacheKey(url) {
  const u = new URL(url, self.registration.scope);
  if (u.origin === self.location.origin) u.search = '';
  return u.href;
}

// بنعلّم الرد إنه جاي من الكاش ولا من الشبكة (للتشخيص بس)
async function stamp(res, from) {
  try {
    if (!res || res.type === 'opaque' || res.status === 0) return res;
    const headers = new Headers(res.headers);
    headers.set('X-SW-Cache', from);
    const body = await res.blob();
    return new Response(body, {
      status: res.status,
      statusText: res.statusText,
      headers: headers
    });
  } catch (e) {
    return res;
  }
}

function withTimeout(promise, ms) {
  return new Promise(function (resolve, reject) {
    const t = setTimeout(function () { reject(new Error('timeout')); }, ms);
    promise.then(
      function (v) { clearTimeout(t); resolve(v); },
      function (e) { clearTimeout(t); reject(e); }
    );
  });
}

async function put(cacheName, key, res) {
  try {
    const c = await caches.open(cacheName);
    await c.put(key, res);
  } catch (e) { /* مفيش مشكلة لو الحفظ فشل */ }
}

async function matchCached(request) {
  const key = cacheKey(request.url);
  const core = await caches.open(CORE_CACHE);
  const hit = await core.match(key);
  if (hit) return hit;
  const runtime = await caches.open(RUNTIME_CACHE);
  return runtime.match(key);
}

/* ---------- التثبيت: تحميل كل صفحات الموقع ---------- */

self.addEventListener('install', function (event) {
  event.waitUntil((async function () {
    const c = await caches.open(CORE_CACHE);
    await Promise.all(CORE.map(async function (p) {
      const url = new URL(p, self.registration.scope).href;
      try {
        const res = await fetch(new Request(url, { cache: 'reload', credentials: 'same-origin' }));
        if (res && res.ok) await c.put(cacheKey(url), res);
      } catch (e) { /* الملف ده مش موجود؟ نكمل الباقي */ }
    }));
    await self.skipWaiting();
  })());
});

/* ---------- التنشيط: مسح الكاش القديم ---------- */

self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    const keys = await caches.keys();
    await Promise.all(keys.map(function (k) {
      if (k.indexOf('thakirli-') === 0 && k !== CORE_CACHE && k !== RUNTIME_CACHE) {
        return caches.delete(k);
      }
      return null;
    }));
    await self.clients.claim();
  })());
});

/* ---------- الصفحات: الشبكة الأول، ولو مفيش نت نفتح من الكاش ---------- */

async function pageStrategy(request) {
  try {
    const res = await withTimeout(fetch(request), NET_TIMEOUT);
    if (res && res.ok) {
      put(CORE_CACHE, cacheKey(request.url), res.clone());
      return stamp(res, 'network');
    }
  } catch (e) { /* الشبكة وقعت أو خدت وقت — نكمّل على الكاش */ }

  const cached = await matchCached(request);
  if (cached) return stamp(cached, 'cache');

  const fallback = await caches.open(CORE_CACHE)
    .then(function (c) { return c.match(cacheKey(new URL('index.html', self.registration.scope).href)); });
  if (fallback) return stamp(fallback, 'cache');

  return new Response('مفيش نت ومفيش نسخة محفوظة من الصفحة دي.', {
    status: 503,
    headers: { 'Content-Type': 'text/plain; charset=utf-8' }
  });
}

/* ---------- باقي الملفات: الكاش الأول وبعدين تحديث في الخلفية ---------- */

async function assetStrategy(request, cacheName) {
  const key = cacheKey(request.url);
  const c = await caches.open(cacheName);
  const cached = await c.match(key);

  const fromNetwork = fetch(request).then(function (res) {
    if (res && (res.ok || res.type === 'opaque')) {
      c.put(key, res.clone()).catch(function () {});
    }
    return res;
  }).catch(function () { return null; });

  if (cached) {
    fromNetwork.catch(function () {});
    return stamp(cached, 'cache');
  }

  const res = await fromNetwork;
  if (res) return stamp(res, 'network');

  return new Response('', { status: 504, statusText: 'Offline' });
}

/* ---------- ملفات التنسيق والسكربتات: الشبكة الأول عشان التحديث يبان فورًا ---------- */

async function codeStrategy(request, cacheName) {
  const key = cacheKey(request.url);
  const c = await caches.open(cacheName);
  try {
    const res = await withTimeout(fetch(request), 3000);
    if (res && res.ok) {
      c.put(key, res.clone()).catch(function () {});
      return stamp(res, 'network');
    }
  } catch (e) { /* الشبكة وقعت — نكمّل على الكاش */ }
  const cached = await c.match(key);
  if (cached) return stamp(cached, 'cache');
  return new Response('', { status: 504, statusText: 'Offline' });
}

/* ---------- التوجيه ---------- */

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  if (req.mode === 'navigate') {
    event.respondWith(pageStrategy(req));
    return;
  }

  if (url.origin === self.location.origin) {
    if (/\.(css|js)$/.test(url.pathname)) {
      event.respondWith(codeStrategy(req, CORE_CACHE));
      return;
    }
    event.respondWith(assetStrategy(req, CORE_CACHE));
    return;
  }

  // خط Cairo من جوجل — بيتحفظ أول ما يتحمّل عشان يشتغل أوفلاين
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(assetStrategy(req, RUNTIME_CACHE));
  }
});
