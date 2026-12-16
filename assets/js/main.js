(function () {
  'use strict';

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ------------------------------------------------------------------ *
   * 1. Scroll progress bar
   * ------------------------------------------------------------------ */
  var progressBar = $('#scroll-progress');
  var progressTicking = false;

  function updateProgress() {
    if (!progressBar) return;
    var doc = document.documentElement;
    var scrollTop = window.pageYOffset || doc.scrollTop || 0;
    var max = doc.scrollHeight - window.innerHeight;
    var pct = max > 0 ? Math.min(100, Math.max(0, (scrollTop / max) * 100)) : 0;
    progressBar.style.width = pct.toFixed(2) + '%';
    progressTicking = false;
  }

  if (progressBar) {
    window.addEventListener('scroll', function () {
      if (!progressTicking) {
        progressTicking = true;
        window.requestAnimationFrame(updateProgress);
      }
    }, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    updateProgress();
  }

  /* ------------------------------------------------------------------ *
   * 2. Theme toggle
   * ------------------------------------------------------------------ */
  var themeToggle = $('#theme-toggle');
  var themeIcon = $('#theme-icon');

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    if (themeToggle) themeToggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    if (themeIcon) themeIcon.textContent = theme === 'dark' ? 'Light' : 'Dark';
  }

  function currentTheme() {
    return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
  }

  function toggleTheme() {
    var next = currentTheme() === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try {
      localStorage.setItem('coinupbtc_theme', next);
    } catch (e) { /* storage unavailable */ }
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme);
    applyTheme(currentTheme());
  }

  /* ------------------------------------------------------------------ *
   * 3. Mobile menu toggle
   * ------------------------------------------------------------------ */
  var menuToggle = $('#menu-toggle');
  var mobileDrawer = $('#mobile-drawer');

  function closeDrawer() {
    if (!mobileDrawer) return;
    mobileDrawer.classList.remove('open');
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', function () {
      var isOpen = mobileDrawer.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
    $$('a', mobileDrawer).forEach(function (link) {
      link.addEventListener('click', closeDrawer);
    });
  }

  /* ------------------------------------------------------------------ *
   * 4. Copy email buttons
   * ------------------------------------------------------------------ */
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) { /* noop */ }
    document.body.removeChild(ta);
  }

  $$('[data-copy]').forEach(function (el) {
    el.addEventListener('click', function () {
      var value = el.dataset.copy || '';
      var tag = $('.copy-tag', el) || el;
      var original = tag.textContent;
      copyText(value).then(function () {
        tag.textContent = 'Copied ✓';
        window.setTimeout(function () { tag.textContent = original; }, 1800);
      });
    });
  });

  /* ------------------------------------------------------------------ *
   * 5. STK-V-204 Calibration Integrity Widget
   * ------------------------------------------------------------------ */
  var stkToggle = $('#stk-toggle');
  var stkBadge = $('#stk-badge');
  var stkCert = $('#stk-cert');
  var stkMsg = $('#stk-msg');
  var stkRing = $('#stk-ring');
  var stkDot = $('#stk-dot');
  var stkInspected = false;

  var STK_DEFAULT_MSG = 'Equipment label claims valid through 2026-09-01. Primary NIST certificate on file. Surface inspection pending.';

  function renderStk() {
    if (!stkBadge || !stkCert || !stkMsg || !stkToggle) return;
    if (stkInspected) {
      stkBadge.textContent = 'INTEGRITY FAIL';
      stkBadge.className = 'badge badge-fail';
      stkCert.textContent = 'EXPIRED 2026-07-31 (-32D)';
      stkCert.style.color = 'var(--fail)';
      stkMsg.textContent = 'Discrepancy detected: equipment label claims valid through 2026-09-01, but primary NIST certificate expired 32 days ago. Presence is not integrity.';
      stkToggle.textContent = 'Reset Standard';
      if (stkRing) stkRing.setAttribute('stroke', '#F87171');
      if (stkDot) stkDot.setAttribute('fill', '#F87171');
    } else {
      stkBadge.textContent = 'SURFACE PASS';
      stkBadge.className = 'badge badge-pass';
      stkCert.textContent = 'UNCHECKED';
      stkCert.style.color = '';
      stkMsg.textContent = STK_DEFAULT_MSG;
      stkToggle.textContent = 'Inspect NIST Primary Cert';
      if (stkRing) stkRing.setAttribute('stroke', '#34D399');
      if (stkDot) stkDot.setAttribute('fill', '#34D399');
    }
  }

  if (stkToggle) {
    stkToggle.addEventListener('click', function () {
      stkInspected = !stkInspected;
      renderStk();
    });
    renderStk();
  }

  /* ------------------------------------------------------------------ *
   * 6. CAPA Accordion
   * ------------------------------------------------------------------ */
  $$('.capa-trigger').forEach(function (trigger) {
    var item = trigger.closest('.capa-item');
    if (!item) return;
    trigger.addEventListener('click', function () {
      var open = item.dataset.open === 'true';
      item.dataset.open = open ? 'false' : 'true';
      trigger.setAttribute('aria-expanded', open ? 'false' : 'true');
    });
  });

  /* ------------------------------------------------------------------ *
   * 7. Koi Video Play/Pause
   * ------------------------------------------------------------------ */
  var koiVideo = $('#koi-video');
  var koiToggle = $('#koi-toggle');

  function syncKoiButton() {
    if (!koiToggle || !koiVideo) return;
    koiToggle.textContent = koiVideo.paused ? 'Play Loop' : 'Pause';
  }

  if (koiVideo && koiToggle) {
    var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      koiVideo.pause();
      koiToggle.textContent = 'Play Loop';
    } else {
      syncKoiButton();
    }
    koiToggle.addEventListener('click', function () {
      if (koiVideo.paused) {
        var p = koiVideo.play();
        if (p && typeof p.catch === 'function') p.catch(function () { /* autoplay blocked */ });
      } else {
        koiVideo.pause();
      }
      syncKoiButton();
    });
    koiVideo.addEventListener('play', syncKoiButton);
    koiVideo.addEventListener('pause', syncKoiButton);
  }

  /* ------------------------------------------------------------------ *
   * 8. Image Lightbox
   * ------------------------------------------------------------------ */
  var lightboxModal = $('#lightbox-modal');
  var lightboxImg = $('#lightbox-img');
  var lightboxCap = $('#lightbox-cap');
  var lightboxCount = $('#lightbox-count');
  var lightboxPrev = $('#lightbox-prev');
  var lightboxNext = $('#lightbox-next');
  var lightboxClose = $('#lightbox-close');
  var lightboxItems = $$('[data-lightbox]');
  var lightboxIndex = 0;
  var lightboxLastFocus = null;

  function renderLightbox() {
    var el = lightboxItems[lightboxIndex];
    if (!el || !lightboxImg) return;
    lightboxImg.src = el.dataset.lightboxSrc || el.src || '';
    lightboxImg.alt = el.dataset.caption || el.alt || '';
    if (lightboxCap) lightboxCap.textContent = el.dataset.caption || el.alt || '';
    if (lightboxCount) lightboxCount.textContent = (lightboxIndex + 1) + ' / ' + lightboxItems.length;
  }

  function openLightbox(index) {
    if (!lightboxModal || !lightboxItems.length) return;
    lightboxLastFocus = document.activeElement;
    lightboxIndex = index;
    renderLightbox();
    lightboxModal.classList.add('open');
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightboxModal) return;
    lightboxModal.classList.remove('open');
    if (lightboxLastFocus && typeof lightboxLastFocus.focus === 'function') lightboxLastFocus.focus();
    lightboxLastFocus = null;
  }

  function stepLightbox(delta) {
    if (!lightboxItems.length) return;
    lightboxIndex = (lightboxIndex + delta + lightboxItems.length) % lightboxItems.length;
    renderLightbox();
  }

  lightboxItems.forEach(function (el, i) {
    el.addEventListener('click', function () { openLightbox(i); });
  });

  if (lightboxPrev) lightboxPrev.addEventListener('click', function () { stepLightbox(-1); });
  if (lightboxNext) lightboxNext.addEventListener('click', function () { stepLightbox(1); });
  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxModal) {
    lightboxModal.addEventListener('click', function (e) {
      if (e.target === lightboxModal) closeLightbox();
    });
  }

  /* ------------------------------------------------------------------ *
   * 9. Live IQ/OQ Verification Modal
   * ------------------------------------------------------------------ */
  var iqoqModal = $('#iqoq-modal');
  var iqoqResults = $('#iqoq-results');
  var iqoqSummary = $('#iqoq-summary');
  var iqoqRerun = $('#iqoq-rerun');
  var iqoqClose = $('#iqoq-close');
  var iqoqLastFocus = null;

  function row(name, pass, detail) {
    return { name: name, pass: !!pass, detail: detail };
  }

  function checkCanonical() {
    var link = document.querySelector('link[rel="canonical"]');
    var href = link && link.href ? link.href : '';
    return row('Canonical & Protocol', !!href, href ? href : 'No canonical link found');
  }

  function checkCookies() {
    var c = document.cookie;
    return row('Zero Cookies', c === '', c === '' ? 'document.cookie is empty' : 'Cookies present: ' + c);
  }

  function checkMedia() {
    var imgs = $$('img', $('main') || document);
    var decoded = 0;
    imgs.forEach(function (img) {
      if (img.complete && img.naturalWidth > 0) decoded++;
    });
    var pass = imgs.length > 0 && decoded === imgs.length;
    return row('Decoded Media Assets', pass, decoded + '/' + imgs.length + ' decoded');
  }

  function checkSchema() {
    var scripts = $$('script[type="application/ld+json"]');
    var found = false;
    scripts.forEach(function (s) {
      try {
        var obj = JSON.parse(s.textContent || '{}');
        var list = Array.isArray(obj) ? obj : [obj];
        list.forEach(function (o) {
          if (o && o['@type'] === 'Person') found = true;
        });
      } catch (e) { /* ignore malformed */ }
    });
    return row('Structured JSON-LD Schema', found, found ? 'Person schema present' : 'No Person schema found');
  }

  function checkStk() {
    var ok = !!(stkToggle && stkBadge && stkCert);
    var state = stkBadge ? stkBadge.textContent : 'missing';
    return row('STK-V-204 Interactive Control', ok, ok ? 'State: ' + state : 'Control elements missing');
  }

  function checkBench() {
    var N = 516;
    var records = [];
    for (var i = 0; i < N; i++) records.push({ id: i, v: i * 2 });
    var map = new Map();
    records.forEach(function (r) { map.set(r.id, r); });

    var lookups = 4000;
    var t0 = performance.now();
    var acc = 0;
    for (var a = 0; a < lookups; a++) {
      var target = (a * 37) % N;
      for (var b = 0; b < records.length; b++) {
        if (records[b].id === target) { acc += records[b].v; break; }
      }
    }
    var t1 = performance.now();
    for (var c = 0; c < lookups; c++) {
      var t2 = (c * 37) % N;
      var hit = map.get(t2);
      if (hit) acc += hit.v;
    }
    var t3 = performance.now();
    var linear = Math.max(0.01, t1 - t0);
    var constant = Math.max(0.01, t3 - t1);
    var speedup = linear / constant;
    var pass = (t1 - t0) >= (t3 - t1) && acc > 0;
    return row('O(N) vs O(1) Lookup Micro-Bench', pass, 'O(N) ' + (t1 - t0).toFixed(2) + 'ms vs O(1) ' + (t3 - t1).toFixed(2) + 'ms (' + speedup.toFixed(1) + 'x)');
  }

  function checkOverflow() {
    var overflow = document.documentElement.scrollWidth - window.innerWidth;
    var pass = overflow <= 1;
    return row('Viewport Overflow Gate', pass, pass ? '0px overflow' : overflow + 'px overflow');
  }

  function checkCinema() {
    var ok = !!(koiVideo && koiVideo.muted === true);
    return row('Local Cinema Stream', ok, ok ? 'muted autoplay compliant' : 'Video missing or not muted');
  }

  function runIqoq() {
    if (!iqoqResults) return;
    var start = performance.now();
    var checks = [
      checkCanonical(),
      checkCookies(),
      checkMedia(),
      checkSchema(),
      checkStk(),
      checkBench(),
      checkOverflow(),
      checkCinema()
    ];
    var total = performance.now() - start;
    var passed = checks.filter(function (c) { return c.pass; }).length;

    iqoqResults.innerHTML = '';
    checks.forEach(function (c) {
      var li = document.createElement('li');
      li.className = 'iqoq-row';
      var badge = document.createElement('span');
      badge.className = 'badge ' + (c.pass ? 'badge-pass' : 'badge-fail');
      badge.textContent = c.pass ? 'PASS' : 'FAIL';
      var name = document.createElement('strong');
      name.textContent = c.name;
      var detail = document.createElement('span');
      detail.className = 'iqoq-detail';
      detail.textContent = c.detail;
      li.appendChild(badge);
      li.appendChild(name);
      li.appendChild(detail);
      iqoqResults.appendChild(li);
    });

    if (iqoqSummary) {
      iqoqSummary.textContent = passed + '/' + checks.length + ' PASS · ' + total.toFixed(2) + 'ms';
    }
  }

  function openIqoq() {
    if (!iqoqModal) return;
    iqoqLastFocus = document.activeElement;
    iqoqModal.classList.add('open');
    runIqoq();
    if (iqoqClose) iqoqClose.focus();
  }

  function closeIqoq() {
    if (!iqoqModal) return;
    iqoqModal.classList.remove('open');
    if (iqoqLastFocus && typeof iqoqLastFocus.focus === 'function') iqoqLastFocus.focus();
    iqoqLastFocus = null;
  }

  $$('[data-open-iqoq]').forEach(function (btn) {
    btn.addEventListener('click', openIqoq);
  });
  if (iqoqRerun) iqoqRerun.addEventListener('click', runIqoq);
  if (iqoqClose) iqoqClose.addEventListener('click', closeIqoq);
  if (iqoqModal) {
    iqoqModal.addEventListener('click', function (e) {
      if (e.target === iqoqModal) closeIqoq();
    });
  }

  /* ------------------------------------------------------------------ *
   * 10. Command Palette
   * ------------------------------------------------------------------ */
  var cmdModal = $('#cmd-modal');
  var cmdInput = $('#cmd-input');
  var cmdList = $('#cmd-list');
  var cmdClose = $('#cmd-close');
  var cmdLastFocus = null;
  var cmdActive = 0;

  var COMMANDS = [
    { label: 'Run Live IQ/OQ Verification', action: function () { closeCmd(); openIqoq(); } },
    { label: 'Toggle Light/Dark Theme', action: function () { toggleTheme(); closeCmd(); } },
    { label: 'Open Helix QMS Desk', url: 'https://coinupbtc.com/helix-qms-desk/' },
    { label: 'Agent Lights', url: 'https://github.com/Coinupbtc/agent-lights' },
    { label: 'Agent Brain', url: 'https://github.com/Coinupbtc/agent-brain' },
    { label: 'Spark Media', url: 'https://github.com/Coinupbtc/spark-media' },
    { label: 'Local + Cloud Council', url: 'https://github.com/Coinupbtc/local-cloud-council' },
    { label: 'Live Talk', url: 'https://github.com/Coinupbtc/live-talk' },
    { label: 'The Arcade', url: 'https://coinupbtc.com/arcade/' },
    { label: 'Local AI Studio', url: 'https://coinupbtc.xyz/studio/' },
    { label: 'The Lab', url: 'https://coinupbtc.xyz/' },
    { label: 'GitHub @Coinupbtc', url: 'https://github.com/Coinupbtc' }
  ];

  var cmdFiltered = COMMANDS.slice();

  function renderCmdList() {
    if (!cmdList) return;
    cmdList.innerHTML = '';
    cmdFiltered.forEach(function (cmd, i) {
      var li = document.createElement('li');
      li.className = 'cmd-item' + (i === cmdActive ? ' active' : '');
      li.textContent = cmd.label;
      li.addEventListener('click', function () { executeCmd(cmd); });
      cmdList.appendChild(li);
    });
  }

  function filterCmd(query) {
    var q = (query || '').trim().toLowerCase();
    cmdFiltered = COMMANDS.filter(function (c) {
      return !q || c.label.toLowerCase().indexOf(q) !== -1;
    });
    cmdActive = 0;
    renderCmdList();
  }

  function executeCmd(cmd) {
    if (!cmd) return;
    if (typeof cmd.action === 'function') {
      cmd.action();
    } else if (cmd.url) {
      window.location.href = cmd.url;
    }
  }

  function openCmd() {
    if (!cmdModal) return;
    cmdLastFocus = document.activeElement;
    cmdModal.classList.add('open');
    if (cmdInput) {
      cmdInput.value = '';
      filterCmd('');
      cmdInput.focus();
    }
  }

  function closeCmd() {
    if (!cmdModal) return;
    cmdModal.classList.remove('open');
    if (cmdLastFocus && typeof cmdLastFocus.focus === 'function') cmdLastFocus.focus();
    cmdLastFocus = null;
  }

  $$('[data-open-cmd]').forEach(function (btn) {
    btn.addEventListener('click', openCmd);
  });
  if (cmdClose) cmdClose.addEventListener('click', closeCmd);
  if (cmdModal) {
    cmdModal.addEventListener('click', function (e) {
      if (e.target === cmdModal) closeCmd();
    });
  }
  if (cmdInput) {
    cmdInput.addEventListener('input', function () { filterCmd(cmdInput.value); });
    cmdInput.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (cmdFiltered.length) {
          cmdActive = (cmdActive + 1) % cmdFiltered.length;
          renderCmdList();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (cmdFiltered.length) {
          cmdActive = (cmdActive - 1 + cmdFiltered.length) % cmdFiltered.length;
          renderCmdList();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        executeCmd(cmdFiltered[cmdActive]);
      }
    });
  }

  /* ------------------------------------------------------------------ *
   * 11. Global keyboard handling
   * ------------------------------------------------------------------ */
  document.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
      e.preventDefault();
      if (cmdModal && cmdModal.classList.contains('open')) closeCmd();
      else openCmd();
      return;
    }

    if (e.key === 'Escape') {
      if (iqoqModal && iqoqModal.classList.contains('open')) { closeIqoq(); return; }
      if (lightboxModal && lightboxModal.classList.contains('open')) { closeLightbox(); return; }
      if (cmdModal && cmdModal.classList.contains('open')) { closeCmd(); return; }
      if (mobileDrawer && mobileDrawer.classList.contains('open')) { closeDrawer(); return; }
    }

    if (lightboxModal && lightboxModal.classList.contains('open')) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); stepLightbox(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); stepLightbox(1); }
    }
  });
})();