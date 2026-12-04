#!/usr/bin/env node
/**
 * Skyee build — zero dependencies (Node 18+).
 *   node scripts/build.mjs
 * Reads src/icons-data.js and writes public/dist/ (CDN files), public/i/ (SEO pages), sitemap.xml, robots.txt:
 *   skyee-icons.css · skyee-icons.min.css · skyee-icons-sprite.svg · skyee-icons.js · skyee-icons.min.js · icons.json · svg/*.svg
 */
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { loadEnv } from './env.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pub = join(root, 'public');
const dist = join(pub, 'dist');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const VERSION = pkg.version;

const ctx = { window: {}, globalThis: {} };
vm.createContext(ctx);
vm.runInContext(readFileSync(join(root, 'src/icons-data.js'), 'utf8'), ctx);
const ICONS = ctx.window.SKYEE_ICON_DATA || ctx.globalThis.SKYEE_ICON_DATA;
if (!ICONS || !ICONS.length) throw new Error('No icons found in src/icons-data.js');

/* Validate the single icon list with clear messages, so a typo is caught here and not in the browser. */
{
  const seen = new Set(), problems = [], ALLOWED = /^(g|path|rect|circle|ellipse|line|polyline|polygon)$/;
  ICONS.forEach((i, n) => {
    const at = `icon #${n + 1} "${i.name}"`;
    if (!/^[a-z0-9][a-z0-9-]{0,39}$/.test(i.name || '')) problems.push(`${at}: name must be lowercase letters, numbers and dashes`);
    if (seen.has(i.name)) problems.push(`${at}: this name is used twice — every icon name must be unique`);
    seen.add(i.name);
    if (!i.category) problems.push(`${at}: category is missing (line format is name|category|tags|svg)`);
    if (!i.tags || i.tags.trim().split(/\s+/).length < 2) problems.push(`${at}: add at least 2 search tags`);
    if (!i.markup || !/^</.test(i.markup)) problems.push(`${at}: the SVG part is missing or does not start with "<"`);
    for (const m of (i.markup || '').matchAll(/<\/?([a-zA-Z]+)/g)) if (!ALLOWED.test(m[1])) { problems.push(`${at}: <${m[1]}> is not allowed (use path, rect, circle, ellipse, line, polyline, polygon, g)`); break; }
    if (/\son\w+=|javascript:|url\(|<script/i.test(i.markup || '')) problems.push(`${at}: scripts, event handlers and url() are not allowed`);
  });
  if (problems.length) { console.error('\n✖ src/icons-data.js has problems:\n  - ' + problems.join('\n  - ') + '\n'); process.exit(1); }
}

const banner = `/*! Skyee v${VERSION} · ${ICONS.length} icons · MIT · V K INDUSTRIES */\n`;
const ATTRS = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const standalone = (m) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" ${ATTRS}>${m}</svg>`;
const maskSvg = (m) => `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='#000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>${m.replace(/"/g, "'")}</svg>`;
const dataUri = (m) => 'data:image/svg+xml,' + encodeURIComponent(maskSvg(m));

rmSync(dist, { recursive: true, force: true });
mkdirSync(join(dist, 'svg'), { recursive: true });

/* ───────── CSS ───────── */
const baseCss = `${banner}
.sky-icon{--sky-icon-size:1em;display:inline-block;flex:none;width:var(--sky-icon-size);height:var(--sky-icon-size);vertical-align:-.125em;background-color:currentColor;-webkit-mask:var(--sky-icon-img) center/contain no-repeat;mask:var(--sky-icon-img) center/contain no-repeat;font-style:normal;line-height:1}
.sky-icon-xs{--sky-icon-size:.75em}.sky-icon-sm{--sky-icon-size:.875em}.sky-icon-lg{--sky-icon-size:1.5em}.sky-icon-xl{--sky-icon-size:2em}.sky-icon-2xl{--sky-icon-size:3em}.sky-icon-3xl{--sky-icon-size:4em}
.sky-icon-16{--sky-icon-size:16px}.sky-icon-20{--sky-icon-size:20px}.sky-icon-24{--sky-icon-size:24px}.sky-icon-32{--sky-icon-size:32px}.sky-icon-48{--sky-icon-size:48px}.sky-icon-64{--sky-icon-size:64px}
.sky-icon-spin{animation:sky-icon-spin 1s linear infinite}.sky-icon-pulse{animation:sky-icon-pulse 1.2s ease-in-out infinite}
.sky-icon-rotate-90{transform:rotate(90deg)}.sky-icon-rotate-180{transform:rotate(180deg)}.sky-icon-rotate-270{transform:rotate(270deg)}
.sky-icon-flip-x{transform:scaleX(-1)}.sky-icon-flip-y{transform:scaleY(-1)}
.sky-icon-fw{width:1.25em;text-align:center}
@keyframes sky-icon-spin{to{transform:rotate(360deg)}}
@keyframes sky-icon-pulse{50%{opacity:.35}}
@media (prefers-reduced-motion:reduce){.sky-icon-spin,.sky-icon-pulse{animation-duration:3s}}
.sky-icon-svg{width:1em;height:1em;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;vertical-align:-.125em;flex:none}
`;
const iconCss = ICONS.map((i) => `.sky-icon-${i.name}{--sky-icon-img:url("${dataUri(i.markup)}")}`).join('\n') + '\n';
writeFileSync(join(dist, 'skyee-icons.css'), baseCss + iconCss);
const min = (s) => s.replace(/\/\*[\s\S]*?\*\//g, (m) => (m.startsWith('/*!') ? m : '')).replace(/\n+/g, '').replace(/\s*([{};:,])\s*/g, '$1');
writeFileSync(join(dist, 'skyee-icons.min.css'), banner + min(baseCss.replace(banner, '') + iconCss));

/* ───────── SVG files + sprite + JSON ───────── */
for (const i of ICONS) writeFileSync(join(dist, 'svg', `${i.name}.svg`), standalone(i.markup) + '\n');
writeFileSync(
  join(dist, 'skyee-icons-sprite.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">\n` +
    ICONS.map((i) => `<symbol id="sky-icon-${i.name}" viewBox="0 0 24 24">${i.markup}</symbol>`).join('\n') +
    `\n</svg>\n`
);
writeFileSync(
  join(dist, 'icons.json'),
  JSON.stringify({ name: 'skyee-icons', version: VERSION, grid: 24, stroke: 2, count: ICONS.length, icons: ICONS }, null, 1)
);

/* ───────── skyee-icons.js : runtime + <sky-icon> web component ───────── */
const map = {};
for (const i of ICONS) map[i.name] = { c: i.category, t: i.tags, m: i.markup };

const runtime = `${banner}(function (root) {
  'use strict';
  var VERSION = ${JSON.stringify(VERSION)};
  var BUILTIN = ${JSON.stringify(map)};
  var custom = {};
  var styleEl = null;
  var ALLOWED = { svg: 1, g: 1, path: 1, rect: 1, circle: 1, ellipse: 1, line: 1, polyline: 1, polygon: 1 };
  var ATTR_OK = /^(d|x|y|x1|y1|x2|y2|cx|cy|r|rx|ry|width|height|points|transform|fill|stroke|stroke-width|stroke-linecap|stroke-linejoin|stroke-miterlimit|stroke-dasharray|stroke-dashoffset|fill-rule|clip-rule|opacity|fill-opacity|stroke-opacity|class|id)$/;
  var NAME_OK = /^[a-z0-9][a-z0-9-]{0,39}$/;

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }

  /** Whitelist-sanitise SVG inner markup (no scripts, handlers, urls, styles). */
  function sanitize(markup) {
    var doc = new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg">' + markup + '</svg>', 'image/svg+xml');
    if (doc.getElementsByTagName('parsererror').length) throw new Error('Invalid SVG markup');
    function walk(node) {
      var out = '';
      for (var n = node.firstChild; n; n = n.nextSibling) {
        if (n.nodeType !== 1) continue;
        var tag = n.localName.toLowerCase();
        if (!ALLOWED[tag]) continue;
        var attrs = '';
        for (var i = 0; i < n.attributes.length; i++) {
          var a = n.attributes[i];
          var v = a.value;
          if (!ATTR_OK.test(a.name) || /url\\s*\\(|javascript:|expression\\(/i.test(v)) continue;
          attrs += ' ' + a.name + '="' + esc(v) + '"';
        }
        out += '<' + tag + attrs + '>' + walk(n) + '</' + tag + '>';
      }
      return out.replace(/<(path|rect|circle|ellipse|line|polyline|polygon)([^>]*)><\\/\\1>/g, '<$1$2/>');
    }
    return walk(doc.documentElement);
  }

  function all() {
    var list = [], k;
    for (k in BUILTIN) list.push({ name: k, category: BUILTIN[k].c, tags: BUILTIN[k].t, markup: BUILTIN[k].m, custom: false });
    for (k in custom) list.push({ name: k, category: custom[k].c || 'custom', tags: custom[k].t || '', markup: custom[k].m, custom: true });
    return list;
  }
  function has(name) { return !!(BUILTIN[name] || custom[name]); }
  function get(name) { var x = custom[name] || BUILTIN[name]; return x ? x.m : null; }

  function svg(name, o) {
    o = o || {};
    var m = typeof o.markup === 'string' ? o.markup : get(name);
    if (m == null) return '';
    var size = o.size || 24;
    var label = o.title ? ' role="img" aria-label="' + esc(o.title) + '"' : ' aria-hidden="true"';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="' + esc(size) + '" height="' + esc(size) + '" fill="none" stroke="' + esc(o.color || 'currentColor') + '" stroke-width="' + esc(o.stroke || 2) + '" stroke-linecap="' + esc(o.cap || 'round') + '" stroke-linejoin="' + esc(o.join || 'round') + '"' + label + (o.cls ? ' class="' + esc(o.cls) + '"' : '') + '>' + m + '</svg>';
  }

  function maskRule(name, m) {
    m = m.replace(/var\\([^)]*\\)/g, '#000');
    var s = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='#000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>" + m.replace(/"/g, "'") + '</svg>';
    return '.sky-icon-' + name + '{--sky-icon-img:url("data:image/svg+xml,' + encodeURIComponent(s) + '")}';
  }
  function paint() {
    if (!styleEl) { styleEl = document.createElement('style'); styleEl.id = 'sky-icon-runtime'; document.head.appendChild(styleEl); }
    var css = '';
    for (var k in custom) css += maskRule(k, custom[k].m) + '\\n';
    styleEl.textContent = css;
  }

  /** Add (or replace) a custom icon at runtime → usable as <i class="sky-icon sky-icon-NAME"> and <sky-icon name="NAME">. */
  function register(name, markup, meta) {
    if (!NAME_OK.test(name)) throw new Error('Icon name must be lowercase letters, numbers and dashes');
    if (BUILTIN[name]) throw new Error('"' + name + '" is a built-in icon name');
    var clean = sanitize(markup);
    if (!clean) throw new Error('Icon has no drawable shapes');
    custom[name] = { m: clean, c: (meta && meta.category) || 'custom', t: (meta && meta.tags) || '' };
    paint();
    return clean;
  }
  function unregister(name) { delete custom[name]; paint(); }

  var SkyeeIcons = { version: VERSION, count: Object.keys(BUILTIN).length, list: all, has: has, get: get, svg: svg, register: register, unregister: unregister, sanitize: sanitize, isBuiltin: function (n) { return !!BUILTIN[n]; } };
  root.SkyeeIcons = SkyeeIcons;

  /* <sky-icon name="home" size="32" stroke="1.5" color="#0a0"></sky-icon> — works in every framework */
  if (root.customElements && !customElements.get('sky-icon')) {
    class SkIcon extends HTMLElement {
      static get observedAttributes() { return ['name', 'size', 'stroke', 'color', 'label']; }
      connectedCallback() { this.render(); }
      attributeChangedCallback() { if (this.isConnected) this.render(); }
      render() {
        var n = this.getAttribute('name');
        this.style.display = 'inline-flex';
        this.style.verticalAlign = '-0.125em';
        var html = svg(n, { size: this.getAttribute('size') || '1em', stroke: this.getAttribute('stroke') || 2, color: this.getAttribute('color') || 'currentColor', title: this.getAttribute('label') });
        this.innerHTML = html;
      }
    }
    customElements.define('sky-icon', SkIcon);
  }
})(typeof window !== 'undefined' ? window : globalThis);
`;
writeFileSync(join(dist, 'skyee-icons.js'), runtime);
const minJs = banner + runtime.replace(banner, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\n\s+/g, '\n');
writeFileSync(join(dist, 'skyee-icons.min.js'), minJs);

/* ES module build */
const esmBody = runtime.replace(banner, '').replace(/\}\)\(typeof window !== 'undefined' \? window : globalThis\);\s*$/, '})(__root);');
writeFileSync(join(dist, 'skyee-icons.esm.js'), `${banner}const __root = {};\n${esmBody}\nexport const SkyeeIcons = __root.SkyeeIcons;\nexport default __root.SkyeeIcons;\n`);


/* ───── SEO: robots.txt, sitemap.xml and one static, crawlable page per icon (i/<name>.html) ─────
   The app uses #/hash routes which search engines cannot index separately, so these tiny pages give every
   icon its own URL, title, description and keywords. Visitors with JavaScript are sent straight to the app. */
const ENV = loadEnv('production');
const SITE = (process.env.SITE_URL || ENV.VITE_WEBSITE || 'https://YOUR-DOMAIN').replace(/\/+$/, '');
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
rmSync(join(pub, 'i'), { recursive: true, force: true }); mkdirSync(join(pub, 'i'), { recursive: true });
const cap = (n) => n.replace(/-/g, ' ');
const page = ({ title, desc, keys, canonical, body, redirect }) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><meta name="keywords" content="${esc(keys)}">
<link rel="canonical" href="${canonical}"><meta name="robots" content="index, follow">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${SITE}/assets/og-image.png"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/svg+xml" href="../assets/favicon.svg"><link rel="stylesheet" href="../dist/skyee-icons.css">
<style>body{font-family:system-ui,Segoe UI,Roboto,sans-serif;max-width:760px;margin:40px auto;padding:0 20px;line-height:1.6;color:#000}code{background:#eef1f7;padding:2px 6px;border-radius:6px}.big{font-size:96px;color:#051329}a{color:#051329}ul{columns:3;list-style:none;padding:0}@media(max-width:600px){ul{columns:2}}</style>
${redirect ? `<script>if(!/bot|crawl|spider/i.test(navigator.userAgent))location.replace(${JSON.stringify(redirect)})</script>` : ''}
</head><body>${body}</body></html>
`;
const urls = [`${SITE}/`, `${SITE}/i/`, `${SITE}/privacy.html`];
for (const ic of ICONS) {
  const n = ic.name, tags = ic.tags.split(/\s+/).filter(Boolean);
  const html = page({
    title: `${cap(n)} icon (SVG) — free ${ic.category} icon | Skyee`,
    desc: `Free ${cap(n)} icon in the Skyee open-source library. Use it with <i class="sky-icon sky-icon-${n}"></i>, download the SVG, or copy the code. Tags: ${tags.join(', ')}.`,
    keys: [`${cap(n)} icon`, `${cap(n)} svg`, ...tags.map((t) => `${t} icon`), 'Skyee', 'free svg icons', ic.category + ' icons'].join(', '),
    canonical: `${SITE}/i/${n}.html`, redirect: `../#/icons/${n}`,
    body: `<p><a href="../">← Skyee</a> · <a href="./">All icons</a></p><i class="sky-icon sky-icon-${n} big" aria-hidden="true"></i><h1>${esc(cap(n))} icon</h1>
<p>A free, open-source <b>${esc(ic.category)}</b> icon from <b>Skyee</b> by V K INDUSTRIES. Related: ${esc(tags.join(', '))}.</p>
<h2>Use it</h2><p><code>&lt;i class="sky-icon sky-icon-${n}"&gt;&lt;/i&gt;</code></p><p>Download: <a href="../dist/svg/${n}.svg">${n}.svg</a> · <a href="../#/icons/${n}">Open in the app</a> · <a href="../#/studio?from=${n}">Remix in the Creation Studio</a></p>`,
  });
  writeFileSync(join(pub, 'i', n + '.html'), html);
  urls.push(`${SITE}/i/${n}.html`);
}
writeFileSync(join(pub, 'i', 'index.html'), page({
  title: `All ${ICONS.length} free SVG icons — Skyee`, desc: `Browse every icon in the Skyee open-source library: ${ICONS.length} unique line icons in ${new Set(ICONS.map((i) => i.category)).size} categories.`,
  keys: 'free svg icons, icon library, icon list, Skyee, open source icons', canonical: `${SITE}/i/`,
  body: `<p><a href="../">← Skyee</a></p><h1>All ${ICONS.length} Skyee</h1><ul>${ICONS.map((i) => `<li><a href="${i.name}.html"><i class="sky-icon sky-icon-${i.name}"></i> ${esc(cap(i.name))}</a></li>`).join('')}</ul>`,
}));
writeFileSync(join(pub, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(join(pub, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

console.log(`✔ Skyee v${VERSION}: ${ICONS.length} icons → public/dist, ${ICONS.length + 1} SEO pages → public/i, sitemap.xml, robots.txt`);

/* ───── keep the example projects connected to the library: copy the fresh dist/ into them ───── */
{
  const { cpSync, existsSync } = await import('node:fs');
  for (const t of ['example/html/skyee-icons', 'example/react/public/skyee-icons']) {
    const parent = join(root, t, '..');
    if (existsSync(parent)) { rmSync(join(root, t), { recursive: true, force: true }); cpSync(dist, join(root, t), { recursive: true }); }
  }
}
