(function () {

  /* تحميل وحدة التحميل في صفحات الدروس وصفحة الدورة */
  if (document.querySelector('.video-embed, .lesson-row') && !document.getElementById('dl-script')) {
    var dl = document.createElement('script');
    dl.id = 'dl-script';
    dl.src = 'assets/js/downloads.js';
    dl.defer = true;
    document.head.appendChild(dl);
  }
  var burger = document.querySelector('.burger');
  var panel = document.getElementById('mobile-nav');
  if (!burger || !panel) return;

  burger.addEventListener('click', function () {
    var open = panel.classList.toggle('open');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
  });

  panel.addEventListener('click', function (e) {
    if (e.target.closest('a')) {
      panel.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && panel.classList.contains('open')) {
      panel.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
      burger.focus();
    }
  });
})();
