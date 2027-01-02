/* ==========================================================
   Sketch — عدد الفتحات
   بيعدّ فتحات كل صفحة وفتحات التطبيق كلها على خدمة عدّ
   مجانية من غير تسجيل. العدد اسمه «عدد الفتحات» وبس.

   جهاز صاحب التطبيق مش بيتحسب: أول جهاز بيفتح التطبيق
   وليه استخدام قديم محفوظ (thakirli.last / thakirli.prog)
   بيسجّل نفسه «صاحب الجهاز» مرة واحدة عند خدمة العدّ،
   وبيقفل على نفسه العدّ للأبد. باقي الأجهزة بتتحسب عادي.
   والزرار في الإعدادات بيلغي أو يرجّع العدّ لجهازك في أي وقت.

   كل حاجة هنا محاطة بـ try/catch: لو الخدمة وقعت أو النت
   قطع، الصفحة بتكمل عادي من غير أي رسالة ولا تهنيج.
   ========================================================== */
(function () {
  'use strict';

  var API = 'https://abacus.jasoncameron.dev';
  var NS = 'hema-sketch-app';
  var SELF_KEY = 'thakirli.counter.self.v1'; /* 'exclude' | 'count' | مش موجود */

  /* الحالة: مستبعد / محسوب / لسه مااتقررش */
  function state() {
    try {
      var v = localStorage.getItem(SELF_KEY);
      return (v === 'exclude' || v === 'count') ? v : null;
    } catch (e) { return 'exclude'; } /* التخزين مقفول: مانعدّش */
  }

  function excluded() { return state() === 'exclude'; }

  function setExcluded(on) {
    try { localStorage.setItem(SELF_KEY, on ? 'exclude' : 'count'); } catch (e) {}
  }

  /* الجهاز ده استخدم التطبيق قبل كده؟ (آخر موضع أو تقدم محفوظ) */
  function priorUse() {
    try {
      if (localStorage.getItem('thakirli.prog.v1')) return true;
      var raw = localStorage.getItem('thakirli.last.v1');
      if (!raw) return false;
      var o = JSON.parse(raw);
      return !!(o && o.href);
    } catch (e) { return false; }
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

  /* ---- القراءة ---- */

  var painters = [];

  function read(key, cb) {
    try {
      if (!window.fetch || typeof cb !== 'function') return;
      fetch(API + '/get/' + NS + '/' + encodeURIComponent(key), { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) { cb(j && typeof j.value === 'number' ? j.value : 0); })
        .catch(function () { cb(null); });
    } catch (e) { cb(null); }
  }

  function refresh() {
    read('total', function (t) {
      read(pageKey(), function (p) {
        for (var i = 0; i < painters.length; i++) {
          try { painters[i](t, p); } catch (e) {}
        }
      });
    });
  }

  /* ---- العدّ ---- */

  function hit(key) {
    try {
      if (!window.fetch) return;
      fetch(API + '/hit/' + NS + '/' + encodeURIComponent(key), {
        cache: 'no-store',
        keepalive: true
      }).catch(function () {});
    } catch (e) {}
  }

  function count() {
    hit(pageKey());
    hit('total');
    /* بعد ما العدّ يوصل، بنعيد قراءة الأرقام عشان الصفحة
       اللي فيها العدد تعرضه شامل الفتحة دي */
    setTimeout(refresh, 1200);
  }

  /* ---- تسجيل جهاز صاحب التطبيق مرة واحدة ---- */

  function claimOwner(cb) {
    try {
      if (!window.fetch) { cb(null); return; }
      fetch(API + '/create/' + NS + '/owner', { cache: 'no-store' })
        .then(function (r) {
          if (r.status === 201) cb(true);        /* الجهاز ده هو الأول */
          else if (r.status === 409) cb(false);  /* فيه جهاز اتسجل قبله */
          else cb(null);
        })
        .catch(function () { cb(null); });
    } catch (e) { cb(null); }
  }

  /* ---- التشغيل: بعد ما الصفحة تخلص تحميل ---- */

  function start() {
    try {
      if (!online()) { refresh(); return; }        /* من غير نت: مفيش عدّ */
      var st = state();
      if (st === 'exclude') { refresh(); return; } /* جهازي: مفيش عدّ */
      if (st === 'count') { count(); return; }     /* اتقرر إنه يتحسب */
      if (!priorUse()) { count(); return; }        /* زاير أول مرة */
      /* جهاز قديم والقرر لسه فاضي: لو هو أول جهاز يسجّل، يتستبعد */
      claimOwner(function (owner) {
        if (owner === true) { setExcluded(true); refresh(); }
        else if (owner === false) { count(); }
        else { refresh(); }
      });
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
