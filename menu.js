/* ==========================================================
   Sketch — القائمة الجانبية + تقدمي + أقسام الباب
   ملف واحد بيشتغل في كل الصفحات: بيضيف زر «القائمة»، ودرج فيه
   التقدم والإعدادات والمواد، و«كمّل من حيث ما وقفت»، وفي صفحات
   الشرح بيعمل شريط أقسام بينط للقسم ويلوّن اللي إنت فيه.
   البيانات بتتخزن في localStorage فبتفضل بعد قفل التطبيق.
   ========================================================== */
(function () {
  'use strict';
  var LS_PROG = 'thakirli.prog.v1';
  var LS_LAST = 'thakirli.last.v1';
  var LS_FS = 'thakirli.fs.v1';

  var BANK = window.THAKIRLI_BANK || 'general';
  var SUBJECTS = [
    ['insects.html', 'حشرات'],
    ['organic-chemistry.html', 'كيمياء عضوية'],
    ['genetics.html', 'وراثة'],
    ['plant-kingdom.html', 'مملكة نباتية'],
    ['analytical-chemistry.html', 'كيمياء تحليلية'],
    ['agricultural-economics.html', 'اقتصاد زراعي'],
    ['english.html', 'إنجليزي'],
    ['critical-thinking.html', 'تفكير ناقد'],
    ['index.html', 'كل المواد']
  ];
  var INSECT_TITLES = {
    1: 'أهمية الحشرات', 2: 'الهيكل الخارجي', 3: 'تحاليق مناطق الجسم', 4: 'عادات التغذية',
    5: 'الحركة', 6: 'التنفس', 7: 'الجهاز الدوري', 8: 'الجهاز الهضمي', 9: 'الإخراج',
    10: 'الجهاز العصبي', 11: 'أعضاء الحس', 12: 'التكون والتبدل الشكلي',
    13: 'الغدد غير الصماء', 14: 'الجهاز التناسلي'
  };
  var GEN_TITLES = {
    1: 'ميكانيكية الوراثة المندلي واللامندلي', 2: 'الكروموسومات ومحتواها من المادة الوراثية',
    3: 'نظم تحديد الجنس والصفات المرتبطة بالجنس', 4: 'الطفرة الوراثية والشواذ الكروموسومية',
    5: 'الوراثة اللا نووية', 6: 'التعبير الجيني في الكائنات الأولية',
    7: 'تنظيم التعبير الجيني', 8: 'الخرائط الجينومية',
    9: 'علم التغيرات الوراثية اللا جينية', 10: 'علم الوراثة الجزيئي',
    11: 'المعلوماتية الحيوية (الحوسبة الحيوية)'
  };
  var CH_TITLES = BANK === 'genetics' ? GEN_TITLES : INSECT_TITLES;

  function read(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  function hash(s) {
    var h = 5381, i;
    for (i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return 'q' + (h >>> 0).toString(36);
  }

  /* ---------- تسجيل التقدم (بتنادي من صفحة البنك) ---------- */
  function recordAnswer(ch, qText, ok) {
    var all = read(LS_PROG, {});
    var b = all[BANK] || (all[BANK] = {});
    var c = b[ch] || (b[ch] = { q: {}, last: null });
    c.q[hash(String(qText))] = ok ? 1 : 0;
    write(LS_PROG, all);
  }
  function recordScore(ch, right, answered, pct) {
    var all = read(LS_PROG, {});
    var b = all[BANK] || (all[BANK] = {});
    var c = b[ch] || (b[ch] = { q: {}, last: null });
    c.last = { r: right, a: answered, p: pct, t: Date.now() };
    write(LS_PROG, all);
  }
  function chapterStats(ch) {
    var all = read(LS_PROG, {});
    var c = ((all[BANK] || {})[ch]) || null;
    if (!c) return null;
    var a = 0, r = 0, k;
    for (k in c.q) if (Object.prototype.hasOwnProperty.call(c.q, k)) { a++; if (c.q[k]) r++; }
    return { answered: a, right: r, wrong: a - r, pct: a ? Math.round((r / a) * 100) : 0, last: c.last || null };
  }
  function totals() {
    var all = read(LS_PROG, {});
    var b = all[BANK] || {};
    var a = 0, r = 0, chs = 0, k, c, q;
    for (k in b) {
      if (!Object.prototype.hasOwnProperty.call(b, k)) continue;
      c = b[k]; chs++;
      for (q in c.q) if (Object.prototype.hasOwnProperty.call(c.q, q)) { a++; if (c.q[q]) r++; }
    }
    return { answered: a, right: r, wrong: a - r, pct: a ? Math.round((r / a) * 100) : 0, chapters: chs };
  }

  window.Thakirli = {
    recordAnswer: recordAnswer,
    recordScore: recordScore,
    chapterStats: chapterStats,
    totals: totals
  };

  /* ---------- حجم الخط ---------- */
  function applyFs(v) {
    var d = document.documentElement;
    d.classList.remove('fs-sm', 'fs-md', 'fs-lg');
    d.classList.add('fs-' + (v || 'md'));
    write(LS_FS, v || 'md');
  }

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function start() {
    applyFs(read(LS_FS, 'md'));

    /* ===== زر القائمة والدرج ===== */
    var btn = el('button', 'tk-fab', '☰ القائمة');
    btn.type = 'button';
    btn.setAttribute('aria-label', 'القائمة');
    document.body.appendChild(btn);

    var scrim = el('div', 'tk-scrim');
    var drawer = el('aside', 'tk-drawer');
    drawer.setAttribute('aria-hidden', 'true');
    drawer.innerHTML =
      '<div class="tk-dhead"><b>القائمة</b><button type="button" class="tk-x" aria-label="اقفل">✕</button></div>' +
      '<div class="tk-body">' +
        '<nav class="tk-nav">' +
          '<a href="index.html" data-p="index.html"><span>🏠</span> الرئيسية</a>' +
          '<a href="subjects.html" data-p="subjects.html"><span>📚</span> المواد الدراسية</a>' +
          '<a href="plan.html" data-p="plan.html"><span>🗓️</span> خطة المذاكرة</a>' +
          '<a href="quiz.html" data-p="quiz.html"><span>⏱️</span> الاختبارات</a>' +
          '<a href="achievements.html" data-p="achievements.html"><span>🏆</span> إنجازاتي</a>' +
          '<a href="tools.html" data-p="tools.html"><span>🧰</span> أدوات المذاكرة</a>' +
          '<a href="favorites.html" data-p="favorites.html"><span>★</span> المفضلة</a>' +
          '<a href="settings.html" data-p="settings.html"><span>⚙️</span> الإعدادات</a>' +
          '<a href="about.html" data-p="about.html"><span>ℹ️</span> حول التطبيق</a>' +
        '</nav>' +
        '<section class="tk-sec"><h3>تقدمي</h3><div id="tkProg" class="tk-prog"></div>' +
          '<a class="tk-more" href="achievements.html">كل إنجازاتي ←</a></section>' +
      '</div>';
    document.body.appendChild(scrim);
    document.body.appendChild(drawer);

    function open() {
      renderDrawer();
      drawer.classList.add('on');
      scrim.classList.add('on');
      drawer.setAttribute('aria-hidden', 'false');
      document.body.classList.add('tk-lock');
    }
    function close() {
      drawer.classList.remove('on');
      scrim.classList.remove('on');
      drawer.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('tk-lock');
    }
    btn.addEventListener('click', open);
    scrim.addEventListener('click', close);
    drawer.querySelector('.tk-x').addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

    /* الصفحة الحالية */
    var here = (location.pathname.split('/').pop() || 'index.html');
    var links = drawer.querySelectorAll('.tk-nav a');
    for (var li = 0; li < links.length; li++) {
      if (links[li].getAttribute('data-p') === here) links[li].classList.add('on');
    }

    function renderDrawer() {
      var t = totals();
      var box = drawer.querySelector('#tkProg');
      var html = '';
      if (!t.answered) {
        html = '<p class="tk-empty">لسه ما جاوبتش ولا سؤال. افتح بنك الأسئلة وابدأ، وأنا هحسبلك كل باب لوحده.</p>';
      } else {
        html += '<div class="tk-total"><b>' + t.answered + '</b> سؤال جاوبته · صح <b>' + t.right + '</b> · غلط <b>' + t.wrong + '</b> · <span dir="ltr">' + t.pct + '%</span></div>';
        var keys = Object.keys(CH_TITLES).map(Number);
        for (var i = 0; i < keys.length; i++) {
          var ch = keys[i], st = chapterStats(ch);
          if (!st || !st.answered) continue;
          html += '<div class="tk-ch"><span class="tk-chn">' + ch + '</span><span class="tk-cht">' + (CH_TITLES[ch] || ('الباب ' + ch)) + '</span>' +
            '<span class="tk-chv">' + st.answered + ' · <span dir="ltr">' + st.pct + '%</span></span></div>';
        }
        html += '<p class="tk-note">الرقم = عدد الأسئلة اللي جاوبتها في الباب، والنسبة على اللي جاوبته.</p>';
      }
      box.innerHTML = html;

    }

    /* ===== شريط أقسام الباب (صفحات الشرح) ===== */
    var chs = [].slice.call(document.querySelectorAll('section.chapter[id]'));
    if (!chs.length) return;

    document.body.classList.add('tk-hasrail');
    if (!document.querySelector('.wrap')) document.body.classList.add('tk-nwrap');
    var railBtn = el('button', 'tk-railbtn', '☰ أقسام الباب');
    railBtn.type = 'button';
    document.body.appendChild(railBtn);
    var rail = el('nav', 'tk-rail');
    rail.setAttribute('aria-label', 'أقسام الباب');
    rail.innerHTML = '<div class="tk-railhead">أقسام الباب<button type="button" class="tk-x" aria-label="اقفل">✕</button></div><div class="tk-raillist" id="tkRailList"></div>';
    document.body.appendChild(rail);

    var list = rail.querySelector('#tkRailList');
    var activeCh = null;

    chs.forEach(function (sec, ci) {
      sec.querySelectorAll('h3.sec').forEach(function (h, hi) {
        if (!h.id) h.id = sec.id + '-s' + (hi + 1);
      });
    });

    function chapterLabel(sec) {
      var h = sec.querySelector('h2, h3');
      if (!h) return sec.id;
      var c = h.cloneNode(true);
      var pg = c.querySelector('.pg');
      if (pg && pg.parentNode) pg.parentNode.removeChild(pg);
      return c.textContent.replace(/\s+/g, ' ').trim();
    }

    function buildRail(chId) {
      var html = '';
      chs.forEach(function (sec) {
        var on = sec.id === chId;
        html += '<a class="tk-railch' + (on ? ' on' : '') + '" href="#' + sec.id + '">' + chapterLabel(sec) + '</a>';
        if (on) {
          var hs = [].slice.call(sec.querySelectorAll('h3.sec'));
          if (hs.length) {
            html += '<div class="tk-railsubs">';
            hs.forEach(function (h) {
              html += '<a class="tk-railsub" href="#' + h.id + '">' + h.textContent.replace(/\s+/g, ' ').trim() + '</a>';
            });
            html += '</div>';
          }
        }
      });
      list.innerHTML = html;
    }

    function setActive(sec) {
      if (!sec || sec.id === activeCh) return;
      activeCh = sec.id;
      buildRail(activeCh);
      var last = { href: location.pathname.split('/').pop() + '#' + sec.id, label: chapterLabel(sec) };
      write(LS_LAST, last);
    }

    buildRail(chs[0].id);
    if (location.hash) {
      var target = document.querySelector(location.hash);
      var parent = target && target.closest ? target.closest('section.chapter[id]') : null;
      if (parent) setActive(parent);
    }

    var ticking = false;
    function spy() {
      ticking = false;
      var line = window.scrollY + Math.max(120, window.innerHeight * 0.25);
      var cur = chs[0];
      for (var i = 0; i < chs.length; i++) {
        var top = chs[i].getBoundingClientRect().top + window.scrollY;
        if (top <= line) cur = chs[i];
      }
      setActive(cur);
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(spy); }
    }, { passive: true });
    spy();

    /* إظهار/إخفاء الشريط: الاختيار بيتحفظ في localStorage زي الوضع الليلي */
    var LS_RAIL = 'thakirli.rail.v1';
    var desk = window.matchMedia ? window.matchMedia('(min-width:1100px)') : null;
    function railPref() { try { return localStorage.getItem(LS_RAIL); } catch (e) { return null; } }
    function setRailPref(v) { try { localStorage.setItem(LS_RAIL, v); } catch (e) {} }
    function applyRailPref() {
      var off = railPref() === 'off' && (!desk || desk.matches);
      if (off) document.body.classList.add('tk-railoff');
      else document.body.classList.remove('tk-railoff');
      railBtn.setAttribute('aria-expanded', off ? 'false' : 'true');
    }
    applyRailPref();
    if (desk) {
      if (desk.addEventListener) desk.addEventListener('change', applyRailPref);
      else if (desk.addListener) desk.addListener(applyRailPref);
    }

    function openRail() { rail.classList.add('on'); scrim.classList.add('on'); document.body.classList.add('tk-lock'); }
    function closeRail() { rail.classList.remove('on'); scrim.classList.remove('on'); document.body.classList.remove('tk-lock'); }
    railBtn.addEventListener('click', function () {
      if (desk && desk.matches) { setRailPref('on'); applyRailPref(); }
      else openRail();
    });
    rail.querySelector('.tk-x').addEventListener('click', function () {
      if (desk && desk.matches) { setRailPref('off'); applyRailPref(); }
      else closeRail();
    });
    scrim.addEventListener('click', closeRail);
    list.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a') : null;
      if (a && rail.classList.contains('on')) closeRail();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

/* تكبير الأشكال: اضغط على أي شكل يفتح على الشاشة كلها مع تكبير وسحب */
(function () {
  var ov, im, scale = 1, tx = 0, ty = 0, drag = false, px = 0, py = 0, pinch = 0;

  function apply() {
    im.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + scale + ')';
  }
  function reset() { scale = 1; tx = 0; ty = 0; apply(); }
  function close() {
    if (!ov) return;
    ov.classList.remove('on');
    document.body.style.overflow = '';
    reset();
  }
  function build() {
    ov = document.createElement('div');
    ov.className = 'tk-zoom';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-label', 'تكبير الشكل');
    var x = document.createElement('button');
    x.type = 'button';
    x.className = 'zx';
    x.setAttribute('aria-label', 'إغلاق');
    x.textContent = '✕';
    var hint = document.createElement('div');
    hint.className = 'zt';
    hint.textContent = 'اضغط مرتين للتكبير أو التصغير — اسحب للتحريك';
    im = document.createElement('img');
    im.alt = '';
    im.draggable = false;
    ov.appendChild(im);
    ov.appendChild(x);
    ov.appendChild(hint);
    document.body.appendChild(ov);

    x.addEventListener('click', function (e) { e.stopPropagation(); close(); });
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

    im.addEventListener('dblclick', function (e) {
      e.preventDefault();
      scale = scale > 1.2 ? 1 : 2.2;
      tx = 0; ty = 0; apply();
    });
    im.addEventListener('wheel', function (e) {
      e.preventDefault();
      var k = e.deltaY < 0 ? 1.18 : 1 / 1.18;
      scale = Math.min(6, Math.max(0.6, scale * k));
      apply();
    }, { passive: false });

    im.addEventListener('pointerdown', function (e) {
      drag = true; px = e.clientX; py = e.clientY;
      try { im.setPointerCapture(e.pointerId); } catch (err) {}
      im.classList.add('grab');
    });
    im.addEventListener('pointermove', function (e) {
      if (!drag) return;
      tx += e.clientX - px; ty += e.clientY - py;
      px = e.clientX; py = e.clientY;
      apply();
    });
    im.addEventListener('pointerup', function () { drag = false; im.classList.remove('grab'); });
    im.addEventListener('pointercancel', function () { drag = false; im.classList.remove('grab'); });

    ov.addEventListener('touchstart', function (e) {
      if (e.touches.length === 2) {
        pinch = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      }
    }, { passive: true });
    ov.addEventListener('touchmove', function (e) {
      if (e.touches.length === 2 && pinch) {
        e.preventDefault();
        var d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        scale = Math.min(6, Math.max(0.6, scale * (d / pinch)));
        pinch = d;
        apply();
      }
    }, { passive: false });
    ov.addEventListener('touchend', function () { pinch = 0; }, { passive: true });
  }

  function open(img) {
    if (!ov) build();
    im.src = img.currentSrc || img.src;
    im.alt = img.alt || '';
    reset();
    ov.classList.add('on');
    document.body.style.overflow = 'hidden';
  }

  function wire() {
    var imgs = document.querySelectorAll('figure img');
    for (var i = 0; i < imgs.length; i++) {
      var img = imgs[i];
      if (img.dataset.tkzoom) continue;
      img.dataset.tkzoom = '1';
      img.style.cursor = 'zoom-in';
      img.addEventListener('click', function (e) { e.preventDefault(); open(this); });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire);
  else wire();
})();
