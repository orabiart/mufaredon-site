(function () {
  'use strict';
  var KEY = 'mufaredon.courses.v1';
  var AR = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
  function ar(n) { return String(n).replace(/\d/g, function (d) { return AR[+d]; }); }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return { courses: {} };
      var o = JSON.parse(raw);
      if (!o || typeof o !== 'object' || !o.courses || typeof o.courses !== 'object') return { courses: {} };
      return o;
    } catch (e) { return { courses: {} }; }
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { return false; } }
  function get(s, id) {
    var c = s.courses[id];
    if (!c || typeof c !== 'object') c = {};
    if (!c.done || typeof c.done !== 'object') c.done = {};
    if (!c.answers || typeof c.answers !== 'object') c.answers = {};
    s.courses[id] = c;
    return c;
  }
  function doneCount(c) { var n = 0; for (var k in c.done) { if (c.done[k]) n++; } return n; }

  var store = load();

  /* ===== صفحة الدورة ===== */
  var page = document.querySelector('[data-course-page]');
  if (page) {
    var cid = page.getAttribute('data-course-page');
    var total = parseInt(page.getAttribute('data-total'), 10) || 0;
    var fill = page.querySelector('[data-progress-fill]');
    var label = page.querySelector('[data-progress-label]');
    var pctEl = page.querySelector('[data-progress-pct]');
    var render = function () {
      var c = get(store, cid), n = doneCount(c);
      var p = total ? Math.round(n * 100 / total) : 0;
      if (fill) fill.style.width = p + '%';
      if (label) label.textContent = 'خلصت ' + ar(n) + ' من ' + ar(total) + ' دروس';
      if (pctEl) pctEl.textContent = ar(p) + '٪';
      var ticks = page.querySelectorAll('[data-tick]');
      for (var i = 0; i < ticks.length; i++) {
        var b = ticks[i], k = b.getAttribute('data-tick'), on = !!c.done[k];
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.textContent = on ? '✓' : '';
        b.setAttribute('aria-label', on ? 'الدرس مكتمل، اضغط للتراجع' : 'علّم الدرس كمكتمل');
        var row = b.parentNode;
        while (row && row !== page && !(row.classList && row.classList.contains('lesson-row'))) row = row.parentNode;
        if (row && row.classList) row.classList.toggle('is-done', on);
      }
    };
    var ticks = page.querySelectorAll('[data-tick]');
    for (var i = 0; i < ticks.length; i++) {
      ticks[i].addEventListener('click', function () {
        var k = this.getAttribute('data-tick'), c = get(store, cid);
        c.done[k] = !c.done[k];
        save(store);
        render();
      });
    }
    var reset = page.querySelector('[data-reset]');
    if (reset) reset.addEventListener('click', function () {
      if (!window.confirm('تحب تصفّر تقدمك في الدورة دي؟')) return;
      store.courses[cid] = { done: {}, answers: {} };
      save(store);
      render();
    });
    render();
  }

  /* ===== كارت الدورة في الفهرس ===== */
  var cards = document.querySelectorAll('[data-course-card]');
  for (var ci = 0; ci < cards.length; ci++) {
    (function (card) {
      var id = card.getAttribute('data-course-card');
      var tot = parseInt(card.getAttribute('data-total'), 10) || 0;
      var c = get(store, id), n = doneCount(c);
      var lab = card.querySelector('[data-card-label]');
      var f = card.querySelector('[data-card-fill]');
      if (lab) lab.textContent = 'خلصت ' + ar(n) + ' من ' + ar(tot) + ' دروس';
      if (f) f.style.width = (tot ? Math.round(n * 100 / tot) : 0) + '%';
    })(cards[ci]);
  }

  /* ===== صفحة الدرس ===== */
  var lesson = document.querySelector('[data-lesson-page]');
  if (lesson) {
    var lid = lesson.getAttribute('data-lesson-page');
    var lcid = lesson.getAttribute('data-course');
    var doneBtn = lesson.querySelector('[data-complete]');
    var doneMsg = lesson.querySelector('[data-done-msg]');
    var paint = function () {
      var c = get(store, lcid), on = !!c.done[lid];
      if (doneBtn) {
        doneBtn.textContent = on ? 'تم إنهاء الدرس ✓' : 'علّم الدرس كمكتمل';
        doneBtn.className = 'btn ' + (on ? 'btn-ghost' : 'btn-primary');
        doneBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      if (doneMsg) doneMsg.hidden = !on;
    };
    if (doneBtn) doneBtn.addEventListener('click', function () {
      var c = get(store, lcid);
      c.done[lid] = !c.done[lid];
      save(store);
      paint();
    });
    paint();

    var qs = lesson.querySelectorAll('[data-question]');
    for (var qi = 0; qi < qs.length; qi++) {
      (function (qEl) {
        var qid = qEl.getAttribute('data-question');
        var correct = parseInt(qEl.getAttribute('data-correct'), 10);
        var inputs = qEl.querySelectorAll('input[type=radio]');
        var check = qEl.querySelector('[data-check]');
        var out = qEl.querySelector('[data-result]');
        var c = get(store, lcid), prev = c.answers[qid];
        var show = function (chosen) {
          for (var i = 0; i < inputs.length; i++) {
            var lab = inputs[i].parentNode;
            lab.classList.remove('is-correct', 'is-wrong');
            if (i === correct) lab.classList.add('is-correct');
            else if (i === chosen) lab.classList.add('is-wrong');
          }
          var ok = chosen === correct;
          if (out) {
            out.textContent = ok ? 'إجابة صحيحة' : 'إجابة غير صحيحة، الصح معلّم بالأخضر';
            out.className = 'qresult ' + (ok ? 'ok' : 'no');
          }
        };
        if (prev && typeof prev.pick === 'number' && inputs[prev.pick]) {
          inputs[prev.pick].checked = true;
          show(prev.pick);
        }
        if (check) check.addEventListener('click', function () {
          var chosen = -1;
          for (var i = 0; i < inputs.length; i++) { if (inputs[i].checked) chosen = parseInt(inputs[i].value, 10); }
          if (chosen < 0) {
            if (out) { out.textContent = 'اختار إجابة الأول'; out.className = 'qresult'; }
            return;
          }
          show(chosen);
          var cc = get(store, lcid);
          cc.answers[qid] = { pick: chosen, correct: chosen === correct };
          save(store);
        });
      })(qs[qi]);
    }
  }
})();
