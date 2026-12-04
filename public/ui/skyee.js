/*! Skyee v0.1 JS — dependency-free · MIT · V K INDUSTRIES */
(function (root) {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var FOCUS = 'a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])';
  var stack = [], lastFocus = null;
  function fire(el, name) { el.dispatchEvent(new CustomEvent('sky:' + name, { bubbles: true })); }
  function backdrop() {
    var b = $('.sky-backdrop[data-auto]');
    if (!b) { b = document.createElement('div'); b.className = 'sky-backdrop'; b.setAttribute('data-auto', ''); document.body.appendChild(b); b.addEventListener('click', function () { var t = stack[stack.length - 1]; if (t) close(t); }); }
    return b;
  }
  function open(el) {
    if (typeof el === 'string') el = $(el); if (!el || el.classList.contains('sky-show')) return;
    lastFocus = document.activeElement; el.classList.add('sky-show'); el.setAttribute('aria-hidden', 'false'); stack.push(el);
    backdrop().classList.add('sky-show'); document.body.style.overflow = 'hidden';
    var f = $(FOCUS, el); setTimeout(function () { (f || el).focus && (f || el).focus(); }, 30); fire(el, 'open');
  }
  function close(el) {
    if (typeof el === 'string') el = $(el); if (!el) return;
    el.classList.remove('sky-show'); el.setAttribute('aria-hidden', 'true'); stack = stack.filter(function (x) { return x !== el; });
    if (!stack.length) { backdrop().classList.remove('sky-show'); document.body.style.overflow = ''; lastFocus && lastFocus.focus && lastFocus.focus(); }
    fire(el, 'close');
  }
  function closeMenus(except) { $$('.sky-menu.sky-show').forEach(function (m) { if (m !== except) { m.classList.remove('sky-show'); var t = m.previousElementSibling; t && t.setAttribute('aria-expanded', 'false'); } }); }
  function toast(msg, opts) {
    opts = opts || {}; var box = $('.sky-toasts'); if (!box) { box = document.createElement('div'); box.className = 'sky-toasts'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
    var t = document.createElement('div'); t.className = 'sky-toast'; t.textContent = msg; box.appendChild(t);
    setTimeout(function () { t.style.transition = 'opacity .3s'; t.style.opacity = 0; setTimeout(function () { t.remove(); }, 300); }, opts.time || 3200); return t;
  }
  function setTheme(name, scope) { (scope || document.documentElement).setAttribute('data-sky-theme', name); try { localStorage.setItem('sky-theme', name); } catch (e) {} }
  function tabs(root) {
    var list = $('[role=tablist]', root), tabsEl = $$('[role=tab]', list);
    function sel(t) { tabsEl.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; var p = document.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !on; }); }
    tabsEl.forEach(function (t, i) { t.addEventListener('click', function () { sel(t); });
      t.addEventListener('keydown', function (e) { var n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null; if (n === null) return; var x = tabsEl[(n + tabsEl.length) % tabsEl.length]; x.focus(); sel(x); }); });
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-sky-toggle]');
    if (t) {
      var kind = t.getAttribute('data-sky-toggle'), tg = t.getAttribute('data-sky-target');
      if (kind === 'modal' || kind === 'offcanvas') { e.preventDefault(); open(tg); }
      else if (kind === 'dropdown') { e.preventDefault(); var m = t.nextElementSibling; var on = !m.classList.contains('sky-show'); closeMenus(m); m.classList.toggle('sky-show', on); t.setAttribute('aria-expanded', on); }
      else if (kind === 'collapse') { var c = $(tg); c.hidden = !c.hidden; t.setAttribute('aria-expanded', !c.hidden); }
      else if (kind === 'toast') { toast(t.getAttribute('data-sky-message') || 'Done'); }
      else if (kind === 'theme') { setTheme(t.getAttribute('data-sky-value')); }
      return;
    }
    var d = e.target.closest('[data-sky-dismiss]');
    if (d) { var host = d.closest('.sky-modal,.sky-offcanvas'); if (host) close(host); else { var a = d.closest('.sky-alert,.sky-toast'); a && a.remove(); } return; }
    if (e.target.classList && e.target.classList.contains('sky-modal') && e.target.classList.contains('sky-show')) close(e.target);
    if (!e.target.closest('.sky-dropdown')) closeMenus();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { var t = stack[stack.length - 1]; if (t) close(t); closeMenus(); }
    if (e.key === 'Tab' && stack.length) {
      var el = stack[stack.length - 1], f = $$(FOCUS, el).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return; var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });
  function init() {
    $$('.sky-modal,.sky-offcanvas').forEach(function (m) { m.setAttribute('aria-hidden', 'true'); if (!m.hasAttribute('role')) m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); });
    $$('[data-sky-tabs]').forEach(tabs);
    try { var s = localStorage.getItem('sky-theme'); if (s && document.documentElement.hasAttribute('data-sky-remember')) setTheme(s); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  root.Skyee = { open: open, close: close, toast: toast, setTheme: setTheme, modal: function (s) { return { open: function () { open(s); }, close: function () { close(s); } }; }, version: '0.1.0' };
})(typeof window !== 'undefined' ? window : globalThis);

/* ───── v0.2 extras: carousel, copy, OTP, toggle group, palette, dropzone, scroll reveal ───── */
(function (root) {
  'use strict';
  var Skyee = root.Skyee; if (!Skyee) return;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  document.addEventListener('click', function (e) {
    var cb = e.target.closest('.sky-carousel-btn');
    if (cb) { var tr = $('.sky-carousel-track', cb.closest('.sky-carousel')); tr.scrollBy({ left: (cb.getAttribute('data-dir') === 'next' ? 1 : -1) * tr.clientWidth * 0.8 }); return; }
    var cp = e.target.closest('[data-sky-copy]');
    if (cp) { var txt = cp.getAttribute('data-sky-copy'); if (txt.charAt(0) === '#') { var el = $(txt); txt = el ? el.textContent : ''; } try { navigator.clipboard.writeText(txt).then(function () { Skyee.toast('Copied'); }); } catch (x) { Skyee.toast('Copy failed'); } return; }
    var tg = e.target.closest('.sky-toggle-group button');
    if (tg) { $$('button', tg.parentNode).forEach(function (b) { b.setAttribute('aria-pressed', b === tg); }); tg.parentNode.dispatchEvent(new CustomEvent('sky:change', { detail: tg.getAttribute('data-value'), bubbles: true })); return; }
    var pa = e.target.closest('[data-sky-palette]'); if (pa) { Skyee.palette(); return; }
    var pi = e.target.closest('.sky-palette li'); if (pi) { var h = pi.getAttribute('data-href'); Skyee.palette(false); if (h) location.href = h; return; }
    if (e.target.classList && e.target.classList.contains('sky-palette')) Skyee.palette(false);
  });
  document.addEventListener('input', function (e) {
    var o = e.target.closest('.sky-otp input');
    if (o) { o.value = o.value.replace(/\D/g, '').slice(-1); var n = o.nextElementSibling; if (o.value && n) n.focus(); }
    var q = e.target.closest('.sky-palette input');
    if (q) { var s = q.value.toLowerCase(); $$('.sky-palette li').forEach(function (li) { li.hidden = s && li.textContent.toLowerCase().indexOf(s) < 0; }); }
  });
  document.addEventListener('keydown', function (e) {
    var o = e.target.closest && e.target.closest('.sky-otp input');
    if (o && e.key === 'Backspace' && !o.value && o.previousElementSibling) o.previousElementSibling.focus();
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && $('.sky-palette')) { e.preventDefault(); Skyee.palette(); }
  });
  ['dragover', 'dragleave', 'drop'].forEach(function (t) { document.addEventListener(t, function (e) { var d = e.target.closest && e.target.closest('.sky-dropzone'); if (!d) return; e.preventDefault(); d.classList.toggle('sky-over', t === 'dragover'); }); });
  Skyee.palette = function (on) {
    var p = $('.sky-palette'); if (!p) return; on = on === undefined ? !p.classList.contains('sky-show') : on;
    p.classList.toggle('sky-show', on); if (on) { var i = $('input', p); i.value = ''; $$('li', p).forEach(function (l) { l.hidden = false; }); setTimeout(function () { i.focus(); }, 30); }
  };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') Skyee.palette(false); });
  if ('IntersectionObserver' in root) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('sky-anim-up'); io.unobserve(x.target); } }); }, { threshold: 0.12 });
    var run = function () { $$('[data-sky-reveal]').forEach(function (n) { n.style.opacity = 0; n.addEventListener('animationstart', function () { n.style.opacity = ''; }, { once: true }); io.observe(n); }); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  }
  Skyee.version = '0.2.0';
})(typeof window !== 'undefined' ? window : globalThis);

/* ───── v0.3 extras: wizard, pricing toggle, countdown, count-up, popover, lightbox, before/after, password strength, sortable table + filter, search pick, scroll progress, back-to-top, toc spy ───── */
(function (root) {
  'use strict';
  var Skyee = root.Skyee; if (!Skyee) return;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* popover: <button data-sky-toggle="popover"> + .sky-popover right after it */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-sky-toggle="popover"]');
    $$('.sky-popover.sky-show').forEach(function (p) { if (!t || p !== (t.parentNode && $('.sky-popover', t.parentNode))) p.classList.remove('sky-show'); });
    if (t) { var p = $('.sky-popover', t.parentNode); if (p) { var on = !p.classList.contains('sky-show'); p.classList.toggle('sky-show', on); t.setAttribute('aria-expanded', on); } }
    /* wizard */
    var nx = e.target.closest('[data-sky-next],[data-sky-prev]');
    if (nx) {
      var w = nx.closest('[data-sky-wizard]'); if (!w) return;
      var panes = $$('.sky-wizard-pane', w), i = panes.findIndex(function (p) { return p.classList.contains('sky-active'); });
      var n = Math.max(0, Math.min(panes.length - 1, i + (nx.hasAttribute('data-sky-next') ? 1 : -1)));
      panes.forEach(function (p, k) { p.classList.toggle('sky-active', k === n); });
      $$('.sky-steps li', w).forEach(function (li, k) { li.classList.toggle('sky-done', k < n); li.classList.toggle('sky-current', k === n); });
      w.dispatchEvent(new CustomEvent('sk:step', { bubbles: true, detail: n }));
    }
    /* lightbox */
    var g = e.target.closest('[data-sky-lightbox] > *');
    if (g) {
      e.preventDefault(); var lb = $('.sky-lightbox'); if (!lb) { lb = document.createElement('div'); lb.className = 'sky-lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.innerHTML = '<button class="sky-btn sky-sm" aria-label="Close" data-sky-lb-close>✕ Close</button><div></div>'; document.body.appendChild(lb); }
      $('div', lb).innerHTML = g.innerHTML; lb.classList.add('sky-show'); $('button', lb).focus();
    }
    if (e.target.closest('[data-sky-lb-close]') || (e.target.classList && e.target.classList.contains('sky-lightbox'))) { var l2 = $('.sky-lightbox'); if (l2) l2.classList.remove('sky-show'); }
    /* search suggestion pick */
    var li = e.target.closest('.sky-search-list li');
    if (li) { var inp = $('input', li.closest('.sky-search')); inp.value = li.textContent.trim(); inp.dispatchEvent(new Event('input', { bubbles: true })); inp.blur(); }
    /* sortable table */
    var th = e.target.closest('table[data-sky-sortable] th');
    if (th) {
      var tb = th.closest('table'), idx = th.cellIndex, asc = th.getAttribute('aria-sort') !== 'ascending';
      $$('th', tb).forEach(function (x) { x.removeAttribute('aria-sort'); }); th.setAttribute('aria-sort', asc ? 'ascending' : 'descending');
      var body = $('tbody', tb), rows = $$('tr', body);
      rows.sort(function (a, b) { var x = a.cells[idx].textContent.trim(), y = b.cells[idx].textContent.trim(), nx2 = parseFloat(x.replace(/[^0-9.\-]/g, '')), ny = parseFloat(y.replace(/[^0-9.\-]/g, '')); var r = (!isNaN(nx2) && !isNaN(ny)) ? nx2 - ny : x.localeCompare(y); return asc ? r : -r; });
      rows.forEach(function (r) { body.appendChild(r); });
    }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var l = $('.sky-lightbox.sky-show'); if (l) l.classList.remove('sky-show'); $$('.sky-popover.sky-show').forEach(function (p) { p.classList.remove('sky-show'); }); } });

  /* input-driven widgets */
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t.matches && t.matches('[data-sky-ba] input')) t.parentNode.style.setProperty('--p', t.value + '%');
    if (t.matches && t.matches('[data-sky-strength]')) {
      var v = t.value, s = 0; if (v.length >= 8) s++; if (/[A-Z]/.test(v) && /[a-z]/.test(v)) s++; if (/\d/.test(v)) s++; if (/[^A-Za-z0-9]/.test(v)) s++; if (v.length >= 12) s++;
      var bar = $(t.getAttribute('data-sky-strength')); if (bar) { var i = $('i', bar); i.style.setProperty('--w', (v ? Math.max(12, s * 20) : 0) + '%'); i.style.setProperty('--c', s <= 1 ? 'var(--sky-danger)' : s <= 3 ? 'var(--sky-warning)' : 'var(--sky-success)'); bar.setAttribute('aria-label', 'Password strength ' + s + ' of 5'); }
    }
    if (t.matches && t.matches('[data-sky-filter]')) {
      var q = t.value.toLowerCase(), tg = $(t.getAttribute('data-sky-filter')); if (tg) $$('tbody tr, li', tg).forEach(function (r) { r.hidden = q && r.textContent.toLowerCase().indexOf(q) < 0; });
    }
    if (t.matches && t.matches('.sky-search input')) { var qq = t.value.toLowerCase(); $$('.sky-search-list li', t.closest('.sky-search')).forEach(function (l) { l.hidden = qq && l.textContent.toLowerCase().indexOf(qq) < 0; }); }
  });

  /* pricing toggle: <div data-sky-pricing> with <input type=checkbox data-sky-pricing-switch> */
  document.addEventListener('change', function (e) {
    var t = e.target; if (t.matches && t.matches('[data-sky-pricing-switch]')) { var w = t.closest('[data-sky-pricing]'); if (w) w.classList.toggle('sky-is-yearly', t.checked); }
    if (t.matches && t.matches('[data-sky-pricing] input[name="sky-bill"]')) { var w2 = t.closest('[data-sky-pricing]'); w2.classList.toggle('sky-is-yearly', t.value === 'yearly'); }
  });

  function tick(el) {
    var end = new Date(el.getAttribute('data-sky-countdown')).getTime(), parts = { d: 86400000, h: 3600000, m: 60000, s: 1000 };
    function r() { var left = Math.max(0, end - Date.now()); ['d', 'h', 'm', 's'].forEach(function (k) { var n = $('[data-' + k + ']', el); if (n) { var v = Math.floor(left / parts[k]); left -= v * parts[k]; n.textContent = (k === 'd' ? v : ('0' + v).slice(-2)); } }); }
    r(); if (!reduce) setInterval(r, 1000);
  }
  function countUp(el) {
    var to = parseFloat(el.getAttribute('data-sky-count')), dec = (String(to).split('.')[1] || '').length, pre = el.getAttribute('data-prefix') || '', suf = el.getAttribute('data-suffix') || '';
    if (reduce) { el.textContent = pre + to.toLocaleString() + suf; return; }
    var t0 = null, dur = 1400; function f(ts) { if (!t0) t0 = ts; var p = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = pre + (to * e).toLocaleString(undefined, { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf; if (p < 1) requestAnimationFrame(f); } requestAnimationFrame(f);
  }
  function init3() {
    $$('[data-sky-countdown]').forEach(tick);
    if ('IntersectionObserver' in root) { var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { countUp(x.target); io.unobserve(x.target); } }); }); $$('[data-sky-count]').forEach(function (n) { io.observe(n); }); } else $$('[data-sky-count]').forEach(countUp);
    $$('[data-sky-wizard]').forEach(function (w) { var p = $$('.sky-wizard-pane', w); if (p.length && !$('.sky-wizard-pane.sky-active', w)) p[0].classList.add('sky-active'); });
    var bar = $('.sky-progress-top[data-sky-scroll] > i');
    var top = $('[data-sky-top]');
    var spy = $$('.sky-toc a[href^="#"]');
    function onS() {
      var h = document.documentElement, p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
      if (bar) bar.style.width = (p * 100) + '%'; if (top) top.hidden = h.scrollTop < 400;
      spy.forEach(function (a) { var s = $(a.getAttribute('href')); if (s) { var r = s.getBoundingClientRect(); a.classList.toggle('sky-active', r.top < 140 && r.bottom > 140); } });
    }
    if (bar || top || spy.length) { document.addEventListener('scroll', onS, { passive: true }); onS(); }
    if (top) top.addEventListener('click', function () { root.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init3); else init3();
  Skyee.version = '0.3.0';
})(typeof window !== 'undefined' ? window : globalThis);

/* ───── v0.4: scroll reveal ───── */
(function (root) {
  'use strict';
  var Skyee = root.Skyee; if (!Skyee || !root.document) return;
  function init() {
    var els = [].slice.call(document.querySelectorAll('[data-sky-reveal]'));
    els.forEach(function (el) { var d = el.getAttribute('data-sky-delay'); if (d) el.style.setProperty('--sky-delay', (+d / 1000) + 's'); });
    if (!('IntersectionObserver' in root)) { els.forEach(function (el) { el.classList.add('sky-in'); }); return; }
    var io = new IntersectionObserver(function (list) { list.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('sky-in'); io.unobserve(x.target); } }); }, { threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  }
  Skyee.reveal = init;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  Skyee.version = '0.4.0';
})(typeof window !== 'undefined' ? window : globalThis);
