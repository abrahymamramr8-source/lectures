/* ==========================================================
   Sketch — عدد الفتحات
   بيعدّ فتحات كل صفحة وفتحات التطبيق كلها على خدمة عدّ
   مجانية من غير تسجيل. العدد اسمه «عدد الفتحات» وبس.
   جهاز صاحب التطبيق مش بيتحسب من أول لحظة، والاختيار
   بيتخزن في localStorage وبيتطبّق في كل صفحة لوحده.
   كل حاجة هنا محاطة بـ try/catch: لو الخدمة وقعت أو النت
   قطع، الصفحة بتكمل عادي من غير أي رسالة ولا تهنيج.
   ========================================================== */
(function () {
  'use strict';

  var API = 'https://abacus.jasoncameron.dev';
  var NS = 'hema-sketch-app';
  var SELF_KEY = 'thakirli.counter.self.v1'; /* 'exclude' | 'count' */

  /* جهازي مستبعد افتراضياً: مفيش مفتاح = مستبعد */
  function excluded() {
    try {
      var v = localStorage.getItem(SELF_KEY);
      return v === null ? true : v === 'exclude';
    } catch (e) { return true; }
  }

  function setExcluded(on) {
    try { localStorage.setItem(SELF_KEY, on ? 'exclude' : 'count'); } catch (e) {}
  }

  function pageKey() {
    try {
      var p = (location.pathname.split('/').pop() || 'index').replace(/\.html?$/i, '');
      p = p.replace(/[^A-Za-z0-9_-]/g, '');
      return p || 'index';
    } catch (e) { return 'index'; }
  }

  function online() {
    try { return !('onLine' in navigator) || navigator.onLine; } catch (e) { return false; }
  }

  var painters = [];

  function refresh() {
    read('total', function (t) {
      read(pageKey(), function (p) {
        for (var i = 0; i < painters.length; i++) {
          try { painters[i](t, p); } catch (e) {}
        }
      });
    });
  }

  function hit(key) {
    try {
      if (!window.fetch) return;
      fetch(API + '/hit/' + NS + '/' + encodeURIComponent(key), {
        cache: 'no-store',
        keepalive: true
      }).catch(function () {});
    } catch (e) {}
  }

  function read(key, cb) {
    try {
      if (!window.fetch || typeof cb !== 'function') return;
      fetch(API + '/get/' + NS + '/' + encodeURIComponent(key), { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          cb(j && typeof j.value === 'number' ? j.value : 0);
        })
        .catch(function () { cb(null); });
    } catch (e) { cb(null); }
  }

  /* العدّ بيحصل بعد ما الصفحة تخلص تحميل، وبعد لحظة صغيرة،
     عشان مايبطّأش فتح الصفحة ولا يزاحم حاجة تانية */
  function start() {
    try {
      if (!online()) { refresh(); return; }   /* من غير نت: مفيش عدّ */
      if (excluded()) { refresh(); return; }  /* جهازي: مفيش عدّ */
      hit(pageKey());
      hit('total');
      /* بعد ما العدّ يوصل، بنعيد قراءة الأرقام عشان الصفحة
         اللي فيها العدد تعرضه شامل الفتحة دي */
      setTimeout(refresh, 1200);
    } catch (e) {}
  }

  try {
    if (document.readyState === 'complete') {
      setTimeout(start, 700);
    } else {
      window.addEventListener('load', function () { setTimeout(start, 700); });
    }
  } catch (e) {}

  window.SketchCounter = {
    excluded: excluded,
    setExcluded: setExcluded,
    pageKey: pageKey,
    onCount: function (fn) { if (typeof fn === 'function') painters.push(fn); },
    refresh: refresh,
    total: function (cb) { read('total', cb); },
    page: function (cb) { read(pageKey(), cb); }
  };
})();
