#!/usr/bin/env node
/**
 * Skyee build — runs after build-icons (npm run dev / build do both automatically).
 *   node scripts/build-ui.mjs
 * Reads public/ui/skyee.css + skyee.js and the component catalogue (src/lib/ui-kit.js), then writes:
 *   public/ui/skyee.min.css · skyee.min.js · tokens.json (Figma / design tokens)
 *   public/ui/c/*.html   one crawlable SEO page per component, template and theme list
 *   public/llms.txt      class list for AI tools   ·   public/ads.txt (only when VITE_ADSENSE_CLIENT is set)
 *   public/sitemap.xml   (Skyee pages are appended)
 */
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadEnv } from './env.mjs';
import { genUtilities } from "./gen-utilities.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pub = join(root, 'public'), ui = join(pub, 'ui');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const ENV = loadEnv('production');
const SITE = (process.env.SITE_URL || ENV.VITE_WEBSITE || 'https://YOUR-DOMAIN').replace(/\/+$/, '');
const NAME = ENV.VITE_SITE_NAME || 'Skyee';
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const UTIL_N = genUtilities(join(ui, 'skyee.css'));
const css = readFileSync(join(ui, 'skyee.css'), 'utf8');
const js = readFileSync(join(ui, 'skyee.js'), 'utf8');
const banner = `/*! Skyee v${pkg.version} · MIT · V K INDUSTRIES */\n`;

/* ───── minify (esbuild when available — it ships with Vite — otherwise a safe fallback) ───── */
let esb = null;
for (const p of ['esbuild', '/opt/npm-tools/node_modules/esbuild']) { try { esb = createRequire(import.meta.url)(p); break; } catch (e) { /* next */ } }
let minCss, minJs;
if (esb) {
  minCss = esb.transformSync(css, { loader: 'css', minify: true }).code;
  minJs = esb.transformSync(js, { loader: 'js', minify: true }).code;
} else {
  minCss = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([{};,>])\s*/g, '$1').trim();
  minJs = js.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\n\s*\n/g, '\n');
}
writeFileSync(join(ui, 'skyee.min.css'), banner + minCss + '\n');
writeFileSync(join(ui, 'skyee.min.js'), banner + minJs + '\n');
const kb = (s) => (Buffer.byteLength(s) / 1024).toFixed(1);

/* ───── class list + design tokens ───── */
const classes = [...new Set([...css.matchAll(/\.(sky-[a-z0-9-]+)/g)].map((m) => m[1]))].sort();
const themes = [...new Set([...css.matchAll(/\[data-sky-theme="([a-z0-9-]+)"\]/g)].map((m) => m[1]))].filter((t) => t !== 'auto');
const tok = (sel) => { const m = css.match(new RegExp('\\[data-sky-theme="' + sel + '"\\][^{]*\\{([^}]*)\\}')); const o = {}; if (m) for (const d of m[1].matchAll(/--sky-([a-z0-9-]+):\s*([^;]+);/g)) o[d[1]] = d[2].trim(); return o; };
const base = (() => { const m = css.match(/:root, \[data-sky-theme="navy"\] \{([^}]*)\}/); const o = {}; if (m) for (const d of m[1].matchAll(/--sky-([a-z0-9-]+):\s*([^;]+);/g)) o[d[1]] = d[2].trim(); return o; })();
const tokens = { $description: 'Skyee design tokens (W3C-style). Import into Figma Tokens / Tokens Studio.', default: Object.fromEntries(Object.entries(base).filter(([k]) => !/^(font|mono|ring|ease|shadow|nav-h)/.test(k)).map(([k, v]) => [k, { value: v, type: /^radius/.test(k) ? 'borderRadius' : 'color' }])), themes: Object.fromEntries(themes.filter((t) => t !== 'navy').map((t) => [t, Object.fromEntries(Object.entries(tok(t)).map(([k, v]) => [k, { value: v, type: 'color' }]))])) };
writeFileSync(join(ui, 'tokens.json'), JSON.stringify(tokens, null, 2) + '\n');

/* ───── kit catalogue → SEO pages ───── */
const kit = await import(pathToFileURL(join(root, 'src/lib/ui-kit.js')).href);
const { KIT, TEMPLATES } = kit;
rmSync(join(ui, 'c'), { recursive: true, force: true }); mkdirSync(join(ui, 'c'), { recursive: true });
const page = ({ title, desc, keys, canonical, body, redirect, ld }) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><meta name="keywords" content="${esc(keys)}">
<link rel="canonical" href="${canonical}"><meta name="robots" content="index, follow">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${SITE}/assets/og-image.png"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/svg+xml" href="../../assets/favicon.svg"><link rel="stylesheet" href="../../dist/skyee-icons.css"><link rel="stylesheet" href="../skyee.css">
<style>body{max-width:860px;margin:32px auto;padding:0 20px}pre{overflow:auto}</style>
${ld ? `<script type="application/ld+json">${JSON.stringify(ld)}</script>` : ''}
${redirect ? `<script>if(!/bot|crawl|spider/i.test(navigator.userAgent))location.replace(${JSON.stringify(redirect)})</script>` : ''}
</head><body class="sky">${body}</body></html>
`;
const urls = [`${SITE}/ui/c/`];
const nav = '<p><a href="../../">← ' + esc(NAME) + '</a> · <a href="./">Skyee components</a> · <a href="../../#/ui/start">Get started</a></p>';
for (const k of KIT) {
  const keys = ['Skyee', k.title + ' CSS', k.title + ' HTML', 'free CSS library', 'responsive CSS framework', 'CSS component library', 'open source UI kit', ...k.tags.split(/\s+/).map((t) => t + ' css component'), k.cat].join(', ');
  writeFileSync(join(ui, 'c', k.id + '.html'), page({
    title: `${k.title} — free ${k.cat} CSS component | Skyee`, desc: `${k.desc} Copy-paste HTML for the ${k.title} component from Skyee, a free open-source CSS library with 50 themes — no build step, no jQuery.`, keys,
    canonical: `${SITE}/ui/c/${k.id}.html`, redirect: `../../#/ui/${k.id}`,
    ld: { '@context': 'https://schema.org', '@type': 'TechArticle', headline: `${k.title} — Skyee`, description: k.desc, author: { '@type': 'Organization', name: ENV.VITE_COMPANY || 'V K INDUSTRIES' }, inLanguage: 'en' },
    body: `${nav}<h1>${esc(k.title)}</h1><p>${esc(k.desc)}</p><h2>Live preview</h2><div class="sky-card sky-card-body">${k.html}</div><h2>HTML</h2><pre>${esc(k.html)}</pre><p><a href="../../#/ui/${k.id}">Open in the Skyee app</a> · <a href="../../#/ui/playground?c=${k.id}">Edit in the playground</a></p><script src="../skyee.js"></script>`,
  }));
  urls.push(`${SITE}/ui/c/${k.id}.html`);
}
for (const t of TEMPLATES) {
  writeFileSync(join(ui, 'c', 'template-' + t.id + '.html'), page({
    title: `${t.title} template — free HTML + CSS | Skyee`, desc: `${t.desc} A free ${t.title.toLowerCase()} template built only with Skyee classes — copy the HTML and ship.`, keys: `${t.title} template, free HTML template, Skyee, CSS library, responsive template`,
    canonical: `${SITE}/ui/c/template-${t.id}.html`, redirect: `../../#/ui/templates/${t.id}`,
    body: `${nav}<h1>${esc(t.title)} template</h1><p>${esc(t.desc)}</p><pre>${esc(t.html)}</pre><p><a href="../../#/ui/templates/${t.id}">Preview and edit in the app</a></p>`,
  }));
  urls.push(`${SITE}/ui/c/template-${t.id}.html`);
}
writeFileSync(join(ui, 'c', 'themes.html'), page({
  title: `${themes.length} free CSS colour themes (light + dark) | Skyee`, desc: `Switch a whole website with one attribute: data-sky-theme. ${themes.length} ready-made light and dark themes plus a brand theme builder.`, keys: 'css color themes, dark mode css, theme switcher, data-sky-theme, Skyee, free css library',
  canonical: `${SITE}/ui/c/themes.html`, redirect: '../../#/ui/themes', body: `${nav}<h1>${themes.length} Skyee themes</h1><ul>${themes.map((t) => `<li><code>data-sky-theme="${t}"</code></li>`).join('')}</ul>`,
}));
urls.push(`${SITE}/ui/c/themes.html`);
writeFileSync(join(ui, 'c', 'index.html'), page({
  title: 'Skyee — free open-source CSS library: components, themes & templates', desc: `${KIT.length} components, ${TEMPLATES.length} templates and ${themes.length} themes. A lighter, themeable alternative to. No build step.`, keys: 'free css library, css components, css themes, modal, offcanvas, navbar, Skyee, open source',
  canonical: `${SITE}/ui/c/`, redirect: '../../#/ui',
  body: `${nav}<h1>Skyee components</h1><ul>${KIT.map((k) => `<li><a href="${k.id}.html">${esc(k.title)}</a> <small>${esc(k.cat)}</small></li>`).join('')}</ul><h2>Templates</h2><ul>${TEMPLATES.map((t) => `<li><a href="template-${t.id}.html">${esc(t.title)}</a></li>`).join('')}</ul><p><a href="themes.html">All themes</a></p>`,
}));

/* ───── sitemap (append) ───── */
const smPath = join(pub, 'sitemap.xml');
if (existsSync(smPath)) {
  let sm = readFileSync(smPath, 'utf8').replace(/\s*<url><loc>[^<]*\/ui\/c\/[^<]*<\/loc><\/url>/g, '');
  sm = sm.replace('</urlset>', urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n') + '\n</urlset>');
  writeFileSync(smPath, sm);
}

/* ───── llms.txt for AI tools and design assistants ───── */
writeFileSync(join(pub, 'llms.txt'), `# Skyee

> Skyee is a free, open-source (MIT) CSS library and component kit by V K INDUSTRIES. No build step, no jQuery. ${KIT.length} components, ${TEMPLATES.length} page templates, ${themes.length} colour themes, 1100+ icons (Skyee).

## Use it
- Add: <link rel="stylesheet" href="${SITE}/ui/skyee.min.css"> and <script src="${SITE}/ui/skyee.min.js" defer></script>
- Icons: <link rel="stylesheet" href="${SITE}/dist/skyee-icons.min.css"> then <i class="sky-icon sky-icon-home"></i>
- Put class="sky" on <body>. Switch themes with data-sky-theme="${themes.slice(0, 4).join('|')}|..." on <html>.
- Components are plain HTML with sky-* classes. Overlays: data-sky-toggle="modal|offcanvas|dropdown|collapse|toast" data-sky-target="#id". JS: Skyee.open, Skyee.close, Skyee.toast, Skyee.setTheme, Skyee.palette.

## Pages
- App: ${SITE}/#/ui
- Components index: ${SITE}/ui/c/
- Design tokens (JSON): ${SITE}/ui/tokens.json
- Themes: ${themes.join(', ')}

## Components
${KIT.map((k) => `- ${k.title} (${k.cat}): ${k.desc}`).join('\n')}

## All CSS classes
${classes.join(' ')}
`);

/* ───── ads.txt (AdSense) ───── */
const ad = (ENV.VITE_ADSENSE_CLIENT || '').replace(/^ca-/, '');
if (ad) writeFileSync(join(pub, 'ads.txt'), `google.com, ${ad}, DIRECT, f08c47fec0942fa0\n`);
else if (existsSync(join(pub, 'ads.txt'))) rmSync(join(pub, 'ads.txt'));

console.log(`✔ Skyee: ${classes.length} classes, ${themes.length} themes, ${KIT.length} components, ${TEMPLATES.length} templates → skyee.min.css ${kb(banner + minCss)} KB, skyee.min.js ${kb(banner + minJs)} KB, ${KIT.length + TEMPLATES.length + 2} SEO pages, tokens.json, llms.txt${ad ? ', ads.txt' : ''}`);
