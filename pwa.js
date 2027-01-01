/* ذاكرلي — تسجيل السيرفس وركر اللي بيخلي الموقع يشتغل أوفلاين. */
(function () {
  if (!('serviceWorker' in navigator)) return;
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js').catch(function () {
      /* لو المتصفح مش مدعّم أو التسجيل فشل، الموقع بيفضل شغال عادي */
    });
  });
})();
