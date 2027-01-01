/* ==========================================================
   Sketch — الأساس المشترك بين شاشات التطبيق
   بيخزّن آخر صفحة، المفضلة، خطة المذاكرة، أيام المذاكرة،
   ونتايج الاختبارات في localStorage، وبيحسب الإنجازات منها.
   ========================================================== */
(function () {
  'use strict';

  var K = {
    last: 'thakirli.last.v1',
    fav: 'thakirli.fav.v1',
    plan: 'thakirli.plan.v1',
    days: 'thakirli.days.v1',
    quiz: 'thakirli.quiz.v1',
    fs: 'thakirli.fs.v1',
    prog: 'thakirli.prog.v1'
  };

  var SUBJ = {
    insects: 'حشرات',
    'organic-chemistry': 'كيمياء عضوية',
    genetics: 'وراثة',
    'plant-kingdom': 'مملكة نباتية',
    'analytical-chemistry': 'كيمياء تحليلية',
    'agricultural-economics': 'اقتصاد زراعي',
    english: 'إنجليزي',
    'critical-thinking': 'تفكير ناقد'
  };

  var BANK_NAME = { insects: 'insects', general: 'general' };

  function read(k, d) {
    try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; }
  }
  function write(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; }
  }
  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }

  function file() { return location.pathname.split('/').pop() || 'index.html'; }

  function pageInfo() {
    var f = file();
    var base = f.replace(/\.html$/, '');
    var key = base.split('-')[0];
    var subject = SUBJ[key] || '';
    var kind = '';
    if (/-explain$/.test(base) || base === 'explanation') kind = 'الشرح';
    else if (/-key$/.test(base)) kind = 'أهم النقط';
    else if (/-bank$/.test(base) || base === 'bank') kind = 'بنك الأسئلة';
    else if (/-sections$/.test(base)) kind = 'سكاشن';
    var h1 = document.querySelector('header h1');
    var label = h1 ? h1.textContent.replace(/\s+/g, ' ').trim() : document.title;
    return { file: f, base: base, subject: subject, kind: kind, label: label };
  }

  function isReading() { return /(explain|key|bank)\.html$/.test(file()); }

  /* ---------- آخر موضع ---------- */
  function recordVisit() {
    if (!isReading()) return;
    var p = pageInfo();
    var parts = [];
    if (p.subject) parts.push(p.subject);
    if (p.kind) parts.push(p.kind);
    var label = parts.join(' — ') || p.label;
    var href = p.file + (location.hash || '');
    var prev = read(K.last, null);
    if (prev && prev.href === href && prev.label === label) return;
    write(K.last, { href: href, label: label, subject: p.subject, kind: p.kind, t: Date.now() });
  }

  /* ---------- أيام المذاكرة ---------- */
  function markDay() {
    var days = read(K.days, []);
    var d = today();
    if (days.indexOf(d) < 0) { days.push(d); write(K.days, days); }
  }

  function streak() {
    var days = read(K.days, []).slice().sort();
    if (!days.length) return 0;
    var set = {};
    days.forEach(function (d) { set[d] = 1; });
    var n = 0, cur = new Date();
    for (var i = 0; i < 400; i++) {
      var s = cur.getFullYear() + '-' + ('0' + (cur.getMonth() + 1)).slice(-2) + '-' + ('0' + cur.getDate()).slice(-2);
      if (set[s]) { n++; cur.setDate(cur.getDate() - 1); }
      else if (i === 0) { cur.setDate(cur.getDate() - 1); }
      else break;
    }
    return n;
  }

  /* ---------- المفضلة ---------- */
  function favList() { return read(K.fav, []); }
  function isFav(href) {
    return favList().some(function (f) { return f.href === href; });
  }
  function toggleFav() {
    var p = pageInfo();
    var href = p.file + (location.hash || '');
    var list = favList();
    var idx = -1;
    for (var i = 0; i < list.length; i++) if (list[i].href === href) { idx = i; break; }
    if (idx >= 0) { list.splice(idx, 1); }
    else {
      var parts = [];
      if (p.subject) parts.push(p.subject);
      if (p.kind) parts.push(p.kind);
      list.unshift({ href: href, label: parts.join(' — ') || p.label, t: Date.now() });
    }
    write(K.fav, list);
    return idx < 0;
  }

  /* ---------- التقدم ---------- */
  function progress() {
    var all = read(K.prog, {});
    var out = { answered: 0, right: 0, wrong: 0, pct: 0, chapters: 0, byBank: {} };
    Object.keys(all).forEach(function (bank) {
      var b = all[bank], a = 0, r = 0, chs = 0;
      Object.keys(b).forEach(function (ch) {
        chs++;
        var q = b[ch].q || {};
        Object.keys(q).forEach(function (k) { a++; if (q[k]) r++; });
      });
      out.answered += a; out.right += r; out.chapters += chs;
      out.byBank[bank] = { answered: a, right: r, chapters: chs };
    });
    out.wrong = out.answered - out.right;
    out.pct = out.answered ? Math.round((out.right / out.answered) * 100) : 0;
    return out;
  }

  function quizzes() { return read(K.quiz, []); }

  /* ---------- واجهة صغيرة ---------- */
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function injectFavButton() {
    if (!isReading()) return;
    var p = pageInfo();
    var href = p.file + (location.hash || '');
    var b = el('button', 'tk-favbtn', isFav(href) ? '★ في المفضلة' : '☆ احفظ');
    b.type = 'button';
    b.addEventListener('click', function () {
      var added = toggleFav();
      b.textContent = added ? '★ في المفضلة' : '☆ احفظ';
      b.classList.toggle('on', added);
    });
    b.classList.toggle('on', isFav(href));
    document.body.appendChild(b);
  }

  function renderResume() {
    var box = document.getElementById('resumeBox');
    if (!box) return;
    var last = read(K.last, null);
    if (!last) { box.hidden = true; return; }
    box.hidden = false;
    box.innerHTML =
      '<div class="resume-t">كمّل من حيث ما وقفت</div>' +
      '<div class="resume-l">' + last.label + '</div>' +
      '<a class="resume-b" href="' + last.href + '">افتح ←</a>';
  }

  function boot() {
    markDay();
    recordVisit();
    injectFavButton();
  }

  window.ThakirliApp = {
    read: read, write: write, K: K, SUBJ: SUBJ,
    pageInfo: pageInfo, isReading: isReading,
    favList: favList, toggleFav: toggleFav, isFav: isFav,
    progress: progress, quizzes: quizzes, streak: streak, markDay: markDay, today: today,
    renderResume: renderResume
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
