/* ==========================================================
   ذاكرلي — القائمة الجانبية + تقدمي + أقسام الباب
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
  var CH_TITLES = {
    1: 'أهمية الحشرات', 2: 'الهيكل الخارجي', 3: 'تحاليق مناطق الجسم', 4: 'عادات التغذية',
    5: 'الحركة', 6: 'التنفس', 7: 'الجهاز الدوري', 8: 'الجهاز الهضمي', 9: 'الإخراج',
    10: 'الجهاز العصبي', 11: 'أعضاء الحس', 12: 'التكون والتبدل الشكلي',
    13: 'الغدد غير الصماء', 14: 'الجهاز التناسلي'
  };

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
        '<a class="tk-resume" id="tkResume" href="#" hidden><span class="tk-rt">▶ كمّل من حيث ما وقفت</span><span class="tk-rl" id="tkResumeLbl"></span></a>' +
        '<section class="tk-sec"><h3>تقدمي</h3><div id="tkProg" class="tk-prog"></div></section>' +
        '<section class="tk-sec"><h3>إعدادات</h3>' +
          '<div class="tk-row"><span>حجم الخط</span><span class="tk-fsbtns">' +
            '<button type="button" data-fs="sm">صغير</button>' +
            '<button type="button" data-fs="md">عادي</button>' +
            '<button type="button" data-fs="lg">كبير</button></span></div>' +
          '<button type="button" class="tk-danger" id="tkClear">امسح تقدمي</button>' +
        '</section>' +
        '<section class="tk-sec"><h3>المواد</h3><div id="tkSubs" class="tk-subs"></div></section>' +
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

    /* المواد */
    var subs = drawer.querySelector('#tkSubs');
    for (var i = 0; i < SUBJECTS.length; i++) {
      var a = el('a', 'tk-sub', SUBJECTS[i][1]);
      a.href = SUBJECTS[i][0];
      subs.appendChild(a);
    }

    /* إعدادات: الخط */
    var fsBtns = drawer.querySelectorAll('.tk-fsbtns button');
    function markFs() {
      var cur = read(LS_FS, 'md');
      for (var k = 0; k < fsBtns.length; k++) fsBtns[k].setAttribute('aria-pressed', fsBtns[k].getAttribute('data-fs') === cur ? 'true' : 'false');
    }
    for (var k = 0; k < fsBtns.length; k++) {
      fsBtns[k].addEventListener('click', function () { applyFs(this.getAttribute('data-fs')); markFs(); });
    }
    markFs();

    /* امسح تقدمي */
    var clearBtn = drawer.querySelector('#tkClear');
    var armed = false;
    clearBtn.addEventListener('click', function () {
      if (!armed) {
        armed = true;
        clearBtn.textContent = 'متأكد؟ اضغط تاني وكل حاجة هتتمسح';
        clearBtn.classList.add('armed');
        setTimeout(function () { armed = false; clearBtn.textContent = 'امسح تقدمي'; clearBtn.classList.remove('armed'); }, 5000);
        return;
      }
      var all = read(LS_PROG, {});
      delete all[BANK];
      write(LS_PROG, all);
      armed = false;
      clearBtn.textContent = 'امسح تقدمي';
      clearBtn.classList.remove('armed');
      renderDrawer();
    });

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

      var last = read(LS_LAST, null);
      var res = drawer.querySelector('#tkResume');
      if (last && last.href) {
        res.hidden = false;
        res.href = last.href;
        drawer.querySelector('#tkResumeLbl').textContent = last.label || '';
      } else {
        res.hidden = true;
      }
    }

    /* ===== شريط أقسام الباب (صفحات الشرح) ===== */
    var chs = [].slice.call(document.querySelectorAll('section[id^="ch"]'));
    if (!chs.length) return;

    document.body.classList.add('tk-hasrail');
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
      var parent = target && target.closest ? target.closest('section[id^="ch"]') : null;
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

    function openRail() { rail.classList.add('on'); scrim.classList.add('on'); document.body.classList.add('tk-lock'); }
    function closeRail() { rail.classList.remove('on'); scrim.classList.remove('on'); document.body.classList.remove('tk-lock'); }
    railBtn.addEventListener('click', openRail);
    rail.querySelector('.tk-x').addEventListener('click', closeRail);
    scrim.addEventListener('click', closeRail);
    list.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a') : null;
      if (a && rail.classList.contains('on')) closeRail();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
