/* ===================================================================
   تحميل ملفات الدروس — المفردون
   يقرأ assets/data/downloads.json ويعرض زر تحميل تحت فيديو الدرس،
   وكمان علامة تحميل صغيرة في صفوف الدروس داخل صفحة الدورة.
   الملفات لازم تكون من مكتبة الفريق (mp3 / mp4)، مش من يوتيوب.
   =================================================================== */
(function () {
  'use strict';

  var DATA_URL = 'assets/downloads.json';

  var CSS = ''
    + '.dl-box{margin-top:18px;border:1px solid var(--line);border-radius:var(--radius-sm);background:#fff;padding:16px 18px}'
    + '.dl-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:12px}'
    + '.dl-head b{font-size:15.5px;font-weight:700;color:var(--ink)}'
    + '.dl-head span{font-size:13px;color:var(--ink-faint)}'
    + '.dl-list{display:flex;flex-wrap:wrap;gap:10px}'
    + '.dl-btn{display:inline-flex;align-items:center;gap:10px;padding:10px 18px;border-radius:999px;border:1px solid var(--brand-soft);background:var(--c-mint);color:#062A28;font-size:14.5px;font-weight:700;line-height:1.4;transition:transform .18s ease,border-color .18s ease,background .18s ease}'
    + '.dl-btn:hover{transform:translateY(-1px);border-color:var(--brand);background:#D3EFE3}'
    + '.dl-btn:focus-visible{outline:2px solid var(--brand);outline-offset:3px}'
    + '.dl-btn svg{flex:0 0 auto}'
    + '.dl-btn .dl-size{font-weight:500;font-size:13px;color:var(--ink-soft)}'
    + '.dl-mini{display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:999px;border:1px solid var(--brand-gray);background:#fff;color:var(--ink-soft);font-size:13px;font-weight:500}'
    + '.dl-mini:hover{border-color:var(--brand);color:var(--ink)}'
    + '.dl-mini svg{flex:0 0 auto}'
    + '@media (max-width:520px){.dl-btn{width:100%;justify-content:center}}';

  var ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="M7 11l5 5 5-5"/><path d="M4 20h16"/></svg>';

  function injectCss() {
    if (document.getElementById('dl-style')) return;
    var s = document.createElement('style');
    s.id = 'dl-style';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function pageKey() {
    var p = location.pathname.split('/').pop() || '';
    return p.replace(/\.html?$/i, '');
  }

  var nf = null;
  try { nf = new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 1 }); } catch (e) { nf = null; }

  function sizeLabel(bytes) {
    if (!bytes || bytes < 1024) return '';
    var mb = bytes / (1024 * 1024);
    if (mb >= 1) return (nf ? nf.format(Math.round(mb * 10) / 10) : mb.toFixed(1)) + ' ميجا';
    var kb = bytes / 1024;
    return (nf ? nf.format(Math.round(kb)) : Math.round(kb)) + ' كيلو';
  }

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  function button(file) {
    var a = el('a', 'dl-btn');
    a.href = file.url;
    a.setAttribute('download', '');
    a.setAttribute('rel', 'noopener');
    a.innerHTML = ICON
      + '<span>' + (file.label || ('تحميل ' + (file.format || ''))) + '</span>'
      + (file.size_bytes ? '<span class="dl-size">' + sizeLabel(file.size_bytes) + '</span>' : '');
    return a;
  }

  function renderLesson(entry) {
    var embed = document.querySelector('.video-embed');
    if (!embed || !entry.files || !entry.files.length) return;

    var box = el('div', 'dl-box');
    var head = el('div', 'dl-head');
    head.appendChild(el('b', null, 'تحميل الدرس'));
    head.appendChild(el('span', null, 'ملفات من مكتبة الفريق، تشتغل بدون إنترنت بعد التحميل'));
    box.appendChild(head);

    var list = el('div', 'dl-list');
    entry.files.forEach(function (f) { list.appendChild(button(f)); });
    box.appendChild(list);

    var anchor = embed.nextElementSibling;
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(box, anchor.nextSibling);
    else embed.parentNode.insertBefore(box, embed.nextSibling);
  }

  function renderCourseRows(data) {
    var rows = document.querySelectorAll('.lesson-row');
    if (!rows.length) return;
    Array.prototype.forEach.call(rows, function (row) {
      var link = row.querySelector('a[href$=".html"]');
      if (!link) return;
      var key = link.getAttribute('href').replace(/\.html?$/i, '');
      var entry = data[key];
      if (!entry || !entry.files || !entry.files.length) return;
      var end = row.querySelector('.end');
      if (!end || end.querySelector('.dl-mini')) return;
      var a = el('a', 'dl-mini', ICON + '<span>تحميل</span>');
      a.href = entry.files[0].url;
      a.setAttribute('download', '');
      a.setAttribute('rel', 'noopener');
      a.setAttribute('aria-label', 'تحميل ملف الدرس');
      end.appendChild(a);
    });
  }

  function start(data) {
    injectCss();
    var key = pageKey();
    if (data && data[key]) renderLesson(data[key]);
    if (data) renderCourseRows(data);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { boot(); });
  } else {
    boot();
  }

  function boot() {
    if (typeof fetch !== 'function') return;
    fetch(DATA_URL, { credentials: 'same-origin' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (json) { if (json && json.lessons) start(json.lessons); })
      .catch(function () { /* الملف مش موجود أو فشل التحميل: منعرضش حاجة */ });
  }
})();
