/* تابات صفحة الدرس: ملخص / تفريغ / أسئلة
   - التاب الأول مفتوح افتراضيًا
   - اللينك بالهاش (#summary / #transcript / #questions) بيفتح التاب الصح
   - شغال باللمس والكيبورد (أسهم يمين/شمال، Home، End) */
(function () {
  'use strict';
  var roots = document.querySelectorAll('[data-lesson-tabs]');
  for (var ri = 0; ri < roots.length; ri++) {
    (function (root) {
      var btns = root.querySelectorAll('[data-ltab]');
      var panels = root.querySelectorAll('[data-lpanel]');
      if (!btns.length || !panels.length) return;
      var names = [];
      for (var i = 0; i < btns.length; i++) names.push(btns[i].getAttribute('data-ltab'));

      function activate(name, focus) {
        if (names.indexOf(name) < 0) return false;
        for (var i = 0; i < btns.length; i++) {
          var b = btns[i], on = b.getAttribute('data-ltab') === name;
          if (on) { b.classList.add('is-active'); } else { b.classList.remove('is-active'); }
          b.setAttribute('aria-selected', on ? 'true' : 'false');
          b.setAttribute('tabindex', on ? '0' : '-1');
          if (on && focus) b.focus();
        }
        for (var j = 0; j < panels.length; j++) {
          var p = panels[j];
          if (p.getAttribute('data-lpanel') === name) { p.removeAttribute('hidden'); }
          else { p.setAttribute('hidden', ''); }
        }
        return true;
      }

      function setHash(name) {
        try {
          if (window.history && history.replaceState) history.replaceState(null, '', '#' + name);
          else location.hash = name;
        } catch (e) { }
      }

      var alias = {
        summary: 'summary', transcript: 'transcript', questions: 'questions',
        'lpanel-summary': 'summary', 'lpanel-transcript': 'transcript', 'lpanel-questions': 'questions',
        'ltab-summary': 'summary', 'ltab-transcript': 'transcript', 'ltab-questions': 'questions'
      };

      function fromHash() {
        var h = String(location.hash || '').replace(/^#/, '');
        if (!h) return false;
        return activate(alias[h] || h, false);
      }

      for (var k = 0; k < btns.length; k++) {
        btns[k].addEventListener('click', function () {
          var n = this.getAttribute('data-ltab');
          activate(n, false);
          setHash(n);
        });
        btns[k].addEventListener('keydown', function (e) {
          var idx = names.indexOf(this.getAttribute('data-ltab'));
          var next = null;
          if (e.key === 'ArrowLeft') { next = names[(idx + 1) % names.length]; }
          else if (e.key === 'ArrowRight') { next = names[(idx - 1 + names.length) % names.length]; }
          else if (e.key === 'Home') { next = names[0]; }
          else if (e.key === 'End') { next = names[names.length - 1]; }
          if (!next) return;
          e.preventDefault();
          activate(next, true);
          setHash(next);
        });
      }

      if (fromHash()) {
        var bar = root.querySelector('.tabbar');
        if (bar && bar.scrollIntoView) {
          setTimeout(function () {
            try { bar.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
            catch (e) { bar.scrollIntoView(); }
          }, 80);
        }
      }

      window.addEventListener('hashchange', function () { fromHash(); });
    })(roots[ri]);
  }
})();
