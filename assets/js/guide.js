/* Local behaviour only: search, screenshot viewer, back-to-top. No network requests. */
(function () {
  'use strict';
  var doc = document;

  // Table of contents starts collapsed on small screens.
  var toc = doc.querySelector('.toc details');
  if (toc && window.matchMedia('(max-width: 979px)').matches) { toc.open = false; }
  if (toc) {
    toc.addEventListener('click', function (e) {
      if (e.target.tagName === 'A' && window.matchMedia('(max-width: 979px)').matches) { toc.open = false; }
    });
  }
  var wasOpen = null;
  window.addEventListener('beforeprint', function () { if (toc) { wasOpen = toc.open; toc.open = true; } });
  window.addEventListener('afterprint', function () { if (toc && wasOpen !== null) { toc.open = wasOpen; } });

  // Back to top
  var top = doc.querySelector('.to-top');
  if (top) {
    var update = function () { top.hidden = window.scrollY < 600; };
    window.addEventListener('scroll', update, { passive: true });
    top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    update();
  }

  // Screenshot viewer (without JavaScript the link simply opens the image)
  var dialog = doc.querySelector('dialog.viewer');
  if (dialog && typeof dialog.showModal === 'function') {
    var img = dialog.querySelector('img');
    var label = dialog.querySelector('.viewer-label');
    var size = dialog.querySelector('.viewer-size');
    doc.addEventListener('click', function (e) {
      var link = e.target.closest ? e.target.closest('a.zoom') : null;
      if (!link || e.ctrlKey || e.metaKey || e.shiftKey) { return; }
      e.preventDefault();
      var thumb = link.querySelector('img');
      img.src = link.getAttribute('href');
      img.alt = thumb.alt;
      img.classList.remove('full');
      size.textContent = 'ดูขนาดจริง';
      label.textContent = link.getAttribute('data-title') || '';
      dialog.showModal();
    });
    size.addEventListener('click', function () {
      var full = img.classList.toggle('full');
      size.textContent = full ? 'พอดีจอ' : 'ดูขนาดจริง';
    });
    dialog.querySelector('.viewer-close').addEventListener('click', function () { dialog.close(); });
    dialog.addEventListener('click', function (e) { if (e.target === dialog) { dialog.close(); } });
  }

  // Offline keyword search over the three guides
  var input = doc.getElementById('q');
  var box = doc.getElementById('results');
  var index = window.KC_SEARCH || [];
  if (!input || !box) { return; }

  function norm(s) { return s.normalize('NFC').toLowerCase(); }
  function esc(s) {
    return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }
  function mark(text, term) {
    var i = norm(text).indexOf(term);
    if (i < 0) { return esc(text); }
    return esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + term.length)) + '</mark>' + esc(text.slice(i + term.length));
  }
  function run() {
    var terms = norm(input.value).split(/\s+/).filter(Boolean);
    if (!terms.length || terms.join('').length < 2) { box.hidden = true; box.innerHTML = ''; return; }
    var hits = [];
    index.forEach(function (entry) {
      var title = norm(entry.title), body = norm(entry.text), score = 0;
      for (var k = 0; k < terms.length; k++) {
        var inTitle = title.indexOf(terms[k]) >= 0, at = body.indexOf(terms[k]);
        if (!inTitle && at < 0) { return; }
        score += inTitle ? 10 : 1;
      }
      var pos = Math.max(body.indexOf(terms[0]), 0), start = Math.max(pos - 40, 0);
      hits.push({ e: entry, score: score, snippet: (start ? '…' : '') + entry.text.slice(start, start + 130) + '…' });
    });
    hits.sort(function (a, b) { return b.score - a.score; });
    box.innerHTML = hits.length
      ? '<p>พบ ' + hits.length + ' หัวข้อ</p>' + hits.map(function (h) {
          return '<a href="' + h.e.page + '#' + h.e.id + '"><b>' + esc(h.e.guide) + '</b> · ' + mark(h.e.title, terms[0]) +
            '<small>' + mark(h.snippet, terms[0]) + '</small></a>';
        }).join('')
      : '<p>ไม่พบคำค้นนี้ ลองใช้คำที่สั้นลง</p>';
    box.hidden = false;
  }
  input.addEventListener('input', run);
  input.addEventListener('focus', run);
  input.addEventListener('keydown', function (e) {
    var first = box.querySelector('a');
    if (e.key === 'Enter' && first) { e.preventDefault(); first.click(); }
    if (e.key === 'ArrowDown' && first) { e.preventDefault(); first.focus(); }
  });
  box.addEventListener('keydown', function (e) {
    var a = doc.activeElement;
    if (e.key === 'ArrowDown' && a.nextElementSibling) { e.preventDefault(); a.nextElementSibling.focus(); }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (a.previousElementSibling && a.previousElementSibling.tagName === 'A') { a.previousElementSibling.focus(); } else { input.focus(); }
    }
  });
  box.addEventListener('click', function (e) { if (e.target.closest('a')) { box.hidden = true; input.blur(); } });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) { box.hidden = true; input.focus(); box.hidden = true; } });
  doc.addEventListener('click', function (e) { if (!e.target.closest('.search')) { box.hidden = true; } });
}());
