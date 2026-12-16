/* Builds real, crawlable HTML pages (no # in the address) into public/:
     /guides/*.html      articles written in content/guides/*.md
     /docs/<section>/<page>.html   every docs page from src/lib/skyee-docs.js
     /components/<category>.html   every component with live preview + code
     /about.html /contact.html /icon-maker.html
   Why: search engines and Google AdSense read the raw HTML. App screens (Studio, gallery) have little text, so ads go ONLY on
   pages with real written content (≥ ADS_MIN_WORDS words); short pages get "noindex" and no ads.
   Run automatically by `npm run build`; or by hand: node scripts/build-pages.mjs */
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { root, loadEnv } from './env.mjs';
import { DOCS } from '../src/lib/skyee-docs.js';
import { KIT } from '../src/lib/ui-kit.js';

const ENV = loadEnv('production'); const pub = join(root, 'public');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const SITE = (ENV.VITE_WEBSITE || '').replace(/\/+$/, '') || 'https://getskyee.com';
const CLIENT = /^ca-pub-\d{10,}$/.test(ENV.VITE_ADSENSE_CLIENT || '') ? ENV.VITE_ADSENSE_CLIENT : '';
const SLOT = (ENV.VITE_ADSENSE_SLOT || '').trim();
const EMAIL = (ENV.VITE_EMAIL || '').trim();
const COMPANY = ENV.VITE_COMPANY || 'V K INDUSTRIES';
const ADS_MIN_WORDS = 400, INDEX_MIN_WORDS = 150;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const fill = (t) => String(t).replace(/\{SITE\}/g, SITE).replace(/\{CDN\}/g, SITE + '/ui/').replace(/\{ICONS\}/g, SITE + '/dist/');
const words = (html) => html.replace(/<(script|style|pre)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
const warn = []; const sitemap = []; let pages = 0;

/* ── tiny markdown: ## h2, paragraphs, - lists, | tables |, ``` code ```, `code`, **bold**, [text](url) ── */
function inline(s) { return esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>'); }
function md(src) {
  const L = src.split('\n'); const out = []; let i = 0;
  while (i < L.length) {
    const l = L[i];
    if (l.startsWith('```')) { const lang = l.slice(3).trim(); const b = []; i++; while (i < L.length && !L[i].startsWith('```')) b.push(L[i++]); i++; out.push(`<pre><code class="lang-${esc(lang)}">${esc(fill(b.join('\n')))}</code></pre>`); continue; }
    if (l.startsWith('## ')) { out.push(`<h2 id="${slug(l.slice(3))}">${inline(l.slice(3))}</h2>`); i++; continue; }
    if (l.startsWith('|')) { const rows = []; while (i < L.length && L[i].startsWith('|')) rows.push(L[i++]); const cells = (r) => r.replace(/^\||\|$/g, '').split('|').map((c) => c.trim()); const [h, , ...b] = rows; out.push(`<div class="gp-scroll"><table><thead><tr>${cells(h).map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${b.map((r) => `<tr>${cells(r).map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`); continue; }
    if (/^(- |\d+\. )/.test(l)) { const ord = /^\d/.test(l); const it = []; while (i < L.length && /^(- |\d+\. )/.test(L[i])) it.push(L[i++].replace(/^(- |\d+\. )/, '')); out.push(`<${ord ? 'ol' : 'ul'}>${it.map((x) => `<li>${inline(x)}</li>`).join('')}</${ord ? 'ol' : 'ul'}>`); continue; }
    if (!l.trim()) { i++; continue; }
    const p = []; while (i < L.length && L[i].trim() && !/^(```|## |\||- |\d+\. )/.test(L[i])) p.push(L[i++]); out.push(`<p>${inline(p.join(' '))}</p>`);
  }
  return fill(out.join('\n'));
}

/* ── page shell ── */
const NAV = [['/', 'Home'], ['/guides/', 'Guides'], ['/docs/', 'Docs'], ['/components/', 'Components'], ['/i/', 'Icons'], ['/icon-maker.html', 'Icon maker']];
const adUnit = () => (CLIENT && SLOT ? `<aside class="gp-ad" aria-label="Advertisement"><small>Advertisement</small><ins class="adsbygoogle" style="display:block" data-ad-client="${CLIENT}" data-ad-slot="${esc(SLOT)}" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({});</script></aside>` : '');
function shell({ path, title, desc, body, ld, index = true, ads = false, crumbs = '' }) {
  const url = SITE + path; const nw = words(body);
  const ok = index && nw >= INDEX_MIN_WORDS; const showAds = ads && ok && nw >= ADS_MIN_WORDS && CLIENT;
  let html = body;
  if (showAds && SLOT) { const k = html.indexOf('<h2'); const j = k > 0 ? html.indexOf('<h2', k + 4) : -1; if (j > 0) html = html.slice(0, j) + adUnit() + html.slice(j); html += adUnit(); }
  const full = `<!doctype html>
<html lang="en" data-sky-theme="navy"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">${ok ? '' : '\n<meta name="robots" content="noindex,follow">'}
<meta property="og:type" content="article"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}/assets/og-image.png">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/ui/skyee.min.css"><link rel="stylesheet" href="/dist/skyee-icons.min.css">
<style>.gp{max-width:820px;margin:0 auto;padding:32px 20px 64px}.gp h1{font-size:clamp(1.8rem,4vw,2.5rem);line-height:1.2;margin:8px 0 12px}.gp h2{margin:40px 0 8px;font-size:1.45rem}.gp p,.gp li{line-height:1.75;font-size:1.04rem}.gp pre{overflow:auto;padding:16px;border-radius:12px;background:#0b1220;color:#e8edf8;font-size:.88rem;line-height:1.55}.gp :not(pre)>code{padding:2px 6px;border-radius:6px;background:var(--sky-surface-2,#eef1f6)}.gp-scroll{overflow-x:auto}.gp table{border-collapse:collapse;width:100%}.gp th,.gp td{padding:8px 12px;border-bottom:1px solid var(--sky-line,#d5dbe6);text-align:left}.gp-meta{color:var(--sky-muted,#5a6882);font-size:.9rem}.gp-ad{margin:32px 0;min-height:100px;text-align:center}.gp-ad small{display:block;color:#8a96ad;font-size:.72rem;margin-bottom:4px}.gp-demo{padding:20px;border:1px solid var(--sky-line,#d5dbe6);border-radius:12px;margin:12px 0}.gp details{margin:8px 0 20px}.gp-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:16px;list-style:none;padding:0}.gp-cards a{display:block;height:100%;padding:16px;border:1px solid var(--sky-line,#d5dbe6);border-radius:12px;text-decoration:none;color:inherit}.gp-cards a:hover{border-color:var(--sky-primary)}.gp-cards b{display:block;margin-bottom:4px}.gp-foot{border-top:1px solid var(--sky-line,#d5dbe6);padding:24px 20px;text-align:center;font-size:.9rem;color:var(--sky-muted,#5a6882)}.gp-foot a{margin:0 8px}.gp-crumb{font-size:.88rem}</style>
${ld ? `<script type="application/ld+json">${JSON.stringify(ld)}</script>\n` : ''}${CLIENT ? `<meta name="google-adsense-account" content="${CLIENT}">\n` : ''}${showAds ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CLIENT}" crossorigin="anonymous"></script>\n` : ''}</head>
<body class="sky"><header class="sky-nav"><div class="sky-container sky-nav-in"><a class="sky-brand" href="/"><i class="sky-icon sky-icon-skyee" aria-hidden="true"></i> Skyee</a><nav aria-label="Main"><ul class="sky-nav-links" style="display:flex;flex-wrap:wrap;gap:4px 14px;list-style:none;margin:0;padding:0">${NAV.map((n) => `<li><a href="${n[0]}">${n[1]}</a></li>`).join('')}</ul></nav></div></header>
<main class="gp">${crumbs}${html}</main>
<footer class="gp-foot"><p><a href="/about.html">About</a><a href="/contact.html">Contact</a><a href="/privacy.html">Privacy policy</a><a href="https://github.com/">Source on GitHub</a></p><p>© ${new Date().getFullYear()} ${esc(COMPANY)} · Skyee is open source under the MIT licence.</p></footer>
<script src="/ui/skyee.min.js" defer></script></body></html>`;
  const file = join(pub, path.replace(/^\//, '')); mkdirSync(join(file, '..'), { recursive: true }); writeFileSync(file, full); pages++;
  if (ok) sitemap.push(url);
  // every sky- class used must exist in the CSS
  return { words: nw, ok, ads: showAds };
}
const css = readFileSync(join(pub, 'ui/skyee.css'), 'utf8');
const icons = new Set((JSON.parse(readFileSync(join(pub, 'dist/icons.json'), 'utf8')).icons || []).map((i) => i.name));
function check(label, html) {
  const bad = new Set(); for (const m of html.matchAll(/(?<![\w-])sky-[a-z0-9-]*[a-z0-9]/g)) { const c = m[0]; if (c.startsWith('sky-icon-')) { if (!icons.has(c.slice(9))) bad.add(c); } else if (!css.includes(c)) bad.add(c); }
  if (bad.size) warn.push(`${label}: unknown classes ${[...bad].join(', ')}`);
}

/* clean generated folders */
for (const d of ['guides', 'docs', 'components']) rmSync(join(pub, d), { recursive: true, force: true });
const report = [];

/* ── guides ── */
const gdir = join(root, 'content/guides');
const guides = readdirSync(gdir).filter((f) => f.endsWith('.md')).map((f) => {
  const raw = readFileSync(join(gdir, f), 'utf8'); const m = {}; let k = 0; const lines = raw.split('\n');
  while (lines[k] && /^[a-z]+: /.test(lines[k])) { const [a, ...r] = lines[k].split(': '); m[a] = r.join(': ').trim(); k++; }
  return { slug: f.replace(/\.md$/, ''), title: m.title, description: m.description, body: lines.slice(k).join('\n') };
}).sort((a, b) => a.title.localeCompare(b.title));
const today = new Date().toISOString().slice(0, 10);
for (const g of guides) {
  const bodyHtml = md(g.body); check('guide ' + g.slug, g.body);
  const rel = guides.filter((x) => x !== g).slice(0, 3);
  const html = `<p class="gp-crumb"><a href="/guides/">← All guides</a></p><h1>${esc(g.title)}</h1><p class="gp-meta">By ${esc(COMPANY)} · Updated ${today}</p>${bodyHtml}<h2 id="more">Keep reading</h2><ul>${rel.map((r) => `<li><a href="/guides/${r.slug}.html">${esc(r.title)}</a></li>`).join('')}</ul><p>Try it yourself in the <a href="/components/">component gallery</a>, or browse the <a href="/docs/">documentation</a>.</p>`;
  const r = shell({ path: `/guides/${g.slug}.html`, title: g.title + ' | Skyee', desc: g.description, body: html, ads: true, ld: { '@context': 'https://schema.org', '@type': 'Article', headline: g.title, description: g.description, dateModified: today, author: { '@type': 'Organization', name: COMPANY }, publisher: { '@type': 'Organization', name: COMPANY }, mainEntityOfPage: SITE + `/guides/${g.slug}.html` } });
  report.push(['guide', g.slug, r.words, r.ok, r.ads]);
}
shell({ path: '/guides/index.html', title: 'Guides: icons, CSS, themes and layouts | Skyee', desc: 'Step-by-step Skyee guides: add SVG icons, build landing pages, dark mode, responsive layouts, forms, accessibility, Flutter and more.', body: `<h1>Skyee guides</h1><p>Practical, step-by-step articles for building with Skyee icons and CSS.</p><ul class="gp-cards">${guides.map((g) => `<li><a href="/guides/${g.slug}.html"><b>${esc(g.title)}</b><span class="gp-meta">${esc(g.description)}</span></a></li>`).join('')}</ul>` });
/* /guides/ → index.html also reachable as /guides/ */

/* ── docs ── */
let n = 0;
const blockHtml = (b) => {
  if (b.t === 'h') return `<h2 id="${slug(b.x)}">${esc(fill(b.x))}</h2>`;
  if (b.t === 'p') return `<p>${esc(fill(b.x))}</p>`;
  if (b.t === 'code') return `<pre><code>${esc(fill(b.x))}</code></pre>`;
  if (b.t === 'note') return `<p><strong>Note:</strong> ${esc(fill(b.x))}</p>`;
  if (b.t === 'table') return `<div class="gp-scroll"><table><thead><tr>${b.head.map((c) => `<th>${esc(fill(c))}</th>`).join('')}</tr></thead><tbody>${b.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(fill(c))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  if (b.t === 'demo') return `<div class="gp-demo">${fill(b.html)}</div><details><summary>Show HTML</summary><pre><code>${esc(fill(b.html))}</code></pre></details>`;
  return '';
};
const docIdx = [];
for (const s of DOCS) for (const pg of s.pages) {
  const body = `<p class="gp-crumb"><a href="/docs/">Docs</a> › ${esc(s.title)}</p><h1>${esc(pg.title)}</h1><p class="gp-lead">${esc(fill(pg.intro || ''))}</p>${pg.blocks.map(blockHtml).join('')}`;
  const r = shell({ path: `/docs/${s.id}/${pg.id}.html`, title: `${pg.title} · ${s.title} | Skyee docs`, desc: (pg.intro || pg.title).slice(0, 155), body, ads: false });
  docIdx.push({ s, pg, ok: r.ok }); n++; report.push(['doc', s.id + '/' + pg.id, r.words, r.ok, r.ads]);
}
shell({ path: '/docs/index.html', title: 'Skyee documentation: CSS, layout, forms, utilities | Skyee', desc: 'Skyee documentation: getting started, themes, layout, content, forms, helpers and utility classes, with live examples and copy-ready HTML.', body: `<h1>Skyee documentation</h1><p>Every page has live examples and HTML you can copy. Start with <a href="/docs/getting-started/install.html">Install</a>.</p>${DOCS.map((s) => `<h2>${esc(s.title)}</h2><ul>${s.pages.map((pg) => `<li><a href="/docs/${s.id}/${pg.id}.html">${esc(pg.title)}</a></li>`).join('')}</ul>`).join('')}<p>Prefer the interactive version? Open the <a href="/#/docs">documentation app</a>.</p>` });

/* ── components, one page per category ── */
const cats = [...new Set(KIT.map((k) => k.cat))];
for (const c of cats) {
  const items = KIT.filter((k) => k.cat === c);
  const body = `<p class="gp-crumb"><a href="/components/">Components</a></p><h1>${esc(c)} components</h1><p>${items.length} ready-made components in the ${esc(c)} category. Every example below is live: copy the HTML and it works with the Skyee stylesheet. For themes, device preview and an accent colour picker, use the <a href="/#/ui">component gallery</a>.</p>${items.map((k) => { check('component ' + k.id, k.html); return `<h2 id="${k.id}">${esc(k.title)}</h2><p>${esc(k.desc)}</p><div class="gp-demo">${fill(k.html)}</div><details><summary>Show HTML</summary><pre><code>${esc(fill(k.html))}</code></pre></details>`; }).join('')}`;
  const r = shell({ path: `/components/${slug(c)}.html`, title: `${c} components: free HTML & CSS examples | Skyee`, desc: `${items.length} free ${c.toLowerCase()} components with live previews and copy-ready HTML: ${items.slice(0, 5).map((k) => k.title).join(', ')} and more.`, body, ads: false });
  report.push(['components', slug(c), r.words, r.ok, r.ads]);
}
shell({ path: '/components/index.html', title: 'Free HTML & CSS components with live previews | Skyee', desc: `${KIT.length} free, responsive, accessible components, grouped by category, with live previews and copy-ready HTML.`, body: `<h1>Skyee components</h1><p>${KIT.length} components in ${cats.length} categories. Pick a category to see live examples and copy the HTML.</p><ul class="gp-cards">${cats.map((c) => `<li><a href="/components/${slug(c)}.html"><b>${esc(c)}</b><span class="gp-meta">${KIT.filter((k) => k.cat === c).length} components</span></a></li>`).join('')}</ul>` });

/* ── about / contact / icon maker ── */
shell({ path: '/about.html', title: `About Skyee | ${COMPANY}`, desc: 'Skyee is a free, open-source icon library, CSS library and icon maker owned by V K INDUSTRIES.', ads: false, body: `<h1>About Skyee</h1>
<p>Skyee is a free, open-source toolkit for people who build websites and apps: ${icons.size} SVG icons, a CSS library with ${KIT.length} ready-made components and 50 themes, and an online icon maker called Creation Studio. Everything can be used for free, including in commercial projects, under the MIT licence.</p>
<h2>Why we made it</h2><p>Many projects need three things at once: a set of consistent icons, a way to build good-looking responsive pages quickly, and a way to draw a missing icon. They usually come from three different places with three different styles. Skyee puts them together so that an icon, a button and a theme share the same grid, the same stroke and the same colours.</p>
<h2>What is inside</h2><ul><li><a href="/i/">Skyee Icons</a>: ${icons.size} SVG icons on a 24 pixel grid that inherit the text colour.</li><li><a href="/components/">Skyee CSS</a>: components, layout helpers, forms and utilities with no build step.</li><li><a href="/icon-maker.html">Creation Studio</a>: a browser-based editor for drawing your own icons.</li><li><a href="/guides/">Guides</a> and <a href="/docs/">documentation</a> with copy-ready code.</li></ul>
<h2>Who is behind it</h2><p>Skyee is created and owned by ${esc(COMPANY)}. The name and logo belong to ${esc(COMPANY)}; the code and icons are open source so that anyone can use, study and improve them.</p>
<h2>How the site is funded</h2><p>The site is free to use. We show a small number of advertisements on article pages to help pay for hosting and development. The tools themselves, such as the icon maker and the component gallery, contain no ads.</p>
<h2>Contribute</h2><p>Found a bug, want a new component or have an icon to suggest? See the <a href="/contact.html">contact page</a>.</p>` });
shell({ path: '/contact.html', title: `Contact Skyee | ${COMPANY}`, desc: 'How to contact the Skyee team at V K INDUSTRIES for support, bug reports, suggestions and licensing questions.', ads: false, body: `<h1>Contact</h1><p>We read every message. Please tell us what you were trying to do, which page you were on and which browser you use.</p><h2>Email</h2><p>${EMAIL ? `<a href="mailto:${esc(EMAIL)}">${esc(EMAIL)}</a>` : 'Email address coming soon.'}</p><h2>What to write to us about</h2><ul><li>A bug or a broken example</li><li>A component or icon you would like to see</li><li>Questions about the licence or using Skyee in a product</li><li>Press and partnership enquiries</li></ul><p>We usually reply within a few days. Skyee is a small project, so please be patient.</p><p>Company: ${esc(COMPANY)}.</p>` });
shell({ path: '/icon-maker.html', title: 'Free Online SVG Icon Maker & Editor | Skyee Creation Studio', desc: 'Skyee Creation Studio is a free online SVG icon maker: draw with shapes, polyline pen, freehand pen and eraser on a 24px grid, then copy or download clean SVG.', ads: false,
  ld: { '@context': 'https://schema.org', '@type': 'WebApplication', name: 'Skyee Creation Studio', url: SITE + '/#/studio', applicationCategory: 'DesignApplication', operatingSystem: 'Any (runs in the browser)', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, publisher: { '@type': 'Organization', name: COMPANY } },
  body: `<h1>Free online SVG icon maker</h1><p>Skyee Creation Studio is a free, open-source SVG icon editor that runs in your browser. There is no sign-up and nothing is uploaded. Draw on a 24 by 24 grid so your icon matches the ${icons.size} ready-made Skyee icons.</p><p><a class="sky-btn" href="/#/studio">Open the icon maker</a></p><h2>What you can do</h2><ul><li>Draw lines, rectangles, circles, ellipses, polygons and stars</li><li>Use the polyline pen for precise paths and the freehand pen for quick sketches that are smoothed automatically</li><li>Rub out mistakes with the eraser, then undo and redo freely</li><li>Snap to the grid and align shapes</li><li>Copy the SVG or download it as a file; exported icons use <code>currentColor</code> so they follow your theme</li></ul><p>New to icon design? Read <a href="/guides/draw-your-own-svg-icon.html">how to draw your own SVG icon</a>.</p>` });

/* ── sitemap: append our pages (build-icons.mjs writes the base file first) ── */
const sm = join(pub, 'sitemap.xml');
if (existsSync(sm)) { let x = readFileSync(sm, 'utf8'); const have = new Set([...x.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])); const add = sitemap.filter((u) => !have.has(u) && !u.endsWith('/index.html')).concat([SITE + '/guides/', SITE + '/docs/', SITE + '/components/']).filter((u) => !have.has(u)); x = x.replace('</urlset>', add.map((u) => `  <url><loc>${u}</loc></url>`).join('\n') + '\n</urlset>'); writeFileSync(sm, x); }

const idx = report.filter((r) => r[3]).length, ads = report.filter((r) => r[4]).length;
console.log(`✔ Pages: ${pages} HTML pages (${idx} of ${report.length} content pages indexable, ${ads} with ads) → guides/, docs/, components/, about, contact, icon-maker`);
if (!CLIENT) console.log('ℹ No VITE_ADSENSE_CLIENT set: pages are built without ads.'); else if (!SLOT) console.log('ℹ VITE_ADSENSE_SLOT is empty: no ad units are placed. Create a Display ad unit in AdSense and put its slot ID in VITE_ADSENSE_SLOT.');
if (/YOUR-DOMAIN|example\.com/.test(SITE)) console.log('⚠ VITE_WEBSITE is still a placeholder (' + SITE + '): canonical links and the sitemap will be wrong. Set VITE_WEBSITE=https://getskyee.com in .env or in the Cloudflare build variables.');
if (!EMAIL) console.log('⚠ VITE_EMAIL is empty: the Contact page has no email address. AdSense expects real contact details.');
if (warn.length) { console.log('⚠ Class check:\n  ' + warn.join('\n  ')); }
if (process.env.SKYEE_PAGES_REPORT) report.sort((a, b) => a[2] - b[2]).forEach((r) => console.log(r.join('\t')));
