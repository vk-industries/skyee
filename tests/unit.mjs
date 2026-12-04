#!/usr/bin/env node
/* Static checks — no browser. Run: node tests/unit.mjs  (after npm run icons) */
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ✔', m); } else { fail++; console.log('  ✗', m); } };
const read = (f) => readFileSync(join(root, f), 'utf8');

const ctx = { window: {}, globalThis: {} }; vm.createContext(ctx);
vm.runInContext(read('src/icons-data.js'), ctx);
const ICONS = ctx.window.SKYEE_ICON_DATA || ctx.globalThis.SKYEE_ICON_DATA;

console.log('Icon data (src/icons-data.js — the single place to add icons)');
ok(ICONS.length >= 100, `at least 100 icons (have ${ICONS.length})`);
const names = ICONS.map((i) => i.name);
ok(new Set(names).size === names.length, 'icon names are unique');
ok(names.every((n) => /^[a-z0-9][a-z0-9-]{0,39}$/.test(n)), 'icon names are lowercase-dash');
ok(ICONS.every((i) => i.category && i.tags.trim().split(/\s+/).length >= 2), 'every icon has a category and 2+ tags');
const ALLOWED = /^(g|path|rect|circle|ellipse|line|polyline|polygon)$/;
let badTag = 0, badAttr = 0;
for (const i of ICONS) {
  for (const m of i.markup.matchAll(/<\/?([a-zA-Z]+)/g)) if (!ALLOWED.test(m[1])) badTag++;
  if (/\son\w+=|javascript:|url\(|<script/i.test(i.markup)) badAttr++;
}
ok(!badTag, 'markup only uses allowed SVG elements');
ok(!badAttr, 'no scripts, event handlers or url() in icons');

console.log('Only one place to add icons');
const holders = [];
const walk = (d) => { for (const n of readdirSync(join(root, d))) { const r = d ? `${d}/${n}` : n; if (statSync(join(root, r)).isDirectory()) { if (!['node_modules', '.git', 'build', 'dist', 'i', 'tests'].includes(n)) walk(r); } else if (/\.(jsx?|mjs)$/.test(n) && /home\|interface\|house start/.test(read(r))) holders.push(r); } };
walk('');
ok(holders.length === 1 && holders[0] === 'src/icons-data.js', `icon definitions exist only in src/icons-data.js${holders.length > 1 ? ' (also in ' + holders.join(', ') + ')' : ''}`);
ok(/THIS IS THE ONLY PLACE/.test(read('src/icons-data.js')), 'icons-data.js tells maintainers it is the only place');

console.log('Generated library (public/dist)');
const css = read('public/dist/skyee-icons.css');
ok((css.match(/^\.sky-icon-[a-z0-9-]+\{--sky-icon-img/gm) || []).length === ICONS.length, 'skyee-icons.css has one rule per icon');
ok(readdirSync(join(root, 'public/dist/svg')).length === ICONS.length, 'dist/svg has one file per icon');
ok((read('public/dist/skyee-icons-sprite.svg').match(/<symbol /g) || []).length === ICONS.length, 'sprite has one symbol per icon');
const json = JSON.parse(read('public/dist/icons.json'));
ok(json.count === ICONS.length && json.icons.length === ICONS.length, 'icons.json is complete');
for (const f of ['skyee-icons.min.css', 'skyee-icons.min.js', 'skyee-icons.js', 'skyee-icons.esm.js']) ok(existsSync(join(root, 'public/dist', f)), `dist/${f} exists`);
ok(read('public/dist/skyee-icons.esm.js').includes('export default'), 'ES module build exports default');

console.log('React project structure');
for (const f of ['src/main.jsx', 'src/App.jsx', 'src/pages/Home.jsx', 'src/pages/Icons.jsx', 'src/pages/Studio.jsx', 'src/pages/Docs.jsx', 'src/pages/Pages.jsx', 'src/pages/Community.jsx', 'src/components/Icon.jsx', 'src/styles/app.css', 'src/styles/studio.css', 'vite.config.js', 'vercel.json', 'public/sw.js', 'public/manifest.webmanifest']) ok(existsSync(join(root, f)), `${f} exists`);
const pkg = JSON.parse(read('package.json'));
ok(Object.keys(pkg.dependencies).sort().join() === 'react,react-dom', 'runtime dependencies are only react and react-dom');
ok(!/bootstrap-icons|react-icons|fontawesome|material-icons|feather|lucide/i.test(JSON.stringify(pkg) + read('src/App.jsx') + read('index.html')), 'no third-party icon libraries');

console.log('No external dependencies');
const ALLOWED_HOSTS = new Set(['www.w3.org', 'cdn.jsdelivr.net', 'YOUR-DOMAIN', 'localhost', 'example.com', 'yourdomain.com', 'your-org', 'github.com', 'www.yourdomain.com', 'schema.org', 'opensource.org']);
const SITE_HOST = (read('.env').match(/^VITE_WEBSITE=https?:\/\/([^\/\s]*)/m) || [])[1]; if (SITE_HOST) ALLOWED_HOSTS.add(SITE_HOST);
const bad = [];
const scan = ['index.html', 'src/App.jsx', 'src/config.js', ...readdirSync(join(root, 'src/pages')).filter((f) => /\.jsx$/.test(f)).map((f) => 'src/pages/' + f)];
for (const f of scan) for (const m of read(f).matchAll(/https?:\/\/([a-zA-Z0-9.-]+)/g)) if (!ALLOWED_HOSTS.has(m[1])) bad.push(`${f}: ${m[1]}`);
ok(!bad.length, 'app code only mentions allowed hosts' + (bad.length ? ' → ' + bad.slice(0, 5).join(', ') : ''));
ok(!/<script[^>]+src=["']https?:|<link[^>]+rel=["'](stylesheet|preload|modulepreload)["'][^>]+href=["']https?:/.test(read('index.html')), 'index.html loads nothing from the internet');

console.log('.env settings');
const envEx = read('.env.example');
ok(existsSync(join(root, '.env')) && /VITE_WEBSITE=/.test(envEx), '.env and .env.example exist');
ok(['VITE_SITE_NAME', 'VITE_COMPANY', 'VITE_WEBSITE', 'VITE_NPM_PACKAGE', 'VITE_EMAIL', 'VITE_GITHUB', 'VITE_PLATFORMS', 'VITE_CDN_BASE', 'VITE_TAGLINE'].every((k) => new RegExp('^' + k + '=', 'm').test(envEx) && read('src/config.js').includes(k)), 'every documented variable is read by src/config.js');
ok(!/(SECRET|PASSWORD|API_KEY|TOKEN)[ \t]*=[ \t]*\S/i.test(read('.env') + envEx.replace(/^#.*$/gm, '')), '.env holds no secrets (empty placeholders only)');
ok(/PUBLIC/.test(envEx), '.env.example warns that VITE_ values are public');

console.log('SEO & brand');
ok(existsSync(join(root, 'public/robots.txt')) && existsSync(join(root, 'public/sitemap.xml')), 'robots.txt and sitemap.xml exist');
ok(readdirSync(join(root, 'public/i')).length === ICONS.length + 1, 'one static SEO page per icon + index');
ok(/<meta name="keywords"[^>]+Skyee/.test(read('index.html')) && /og:image/.test(read('index.html')) && /application\/ld\+json/.test(read('index.html')), 'index.html has keywords, Open Graph and JSON-LD');
ok(['assets/logo.svg', 'assets/favicon.svg', 'assets/brand.webm', 'assets/brand-poster.jpg', 'assets/icons/favicon.ico', 'assets/icons/maskable-512x512.png'].every((f) => existsSync(join(root, 'public', f))), 'logo, favicons and brand video exist');

console.log('API key & secret');
ok(/SKYEE_API_SECRET/.test(envEx) && /VITE_SKYEE_API_KEY/.test(envEx), '.env.example documents key and secret');
ok(!/VITE_[A-Z_]*(SECRET|PRIVATE|PASSWORD)/.test(read('.env') + read('src/config.js')), 'secret never has a VITE_ prefix');
ok(/secret:\s*true/.test(read('scripts/env.mjs')) && /secret/.test(read('scripts/env.mjs').split('browserEnv')[1] || ''), 'browserEnv excludes secret keys');
ok(/skyee_pk_/.test(read('scripts/gen-keys.mjs')) && /skyee_sk_/.test(read('scripts/gen-keys.mjs')), 'gen-keys makes skyee_pk_ / skyee_sk_ pairs');
ok(/\.env\.local/.test(read('.gitignore')), '.env.local is git-ignored');
ok(existsSync(join(root, 'integrations/flutter/skyee/lib/src/skyee_icons.dart')) && existsSync(join(root, 'USER-GUIDE.md')) && existsSync(join(root, 'NOTICE')), 'Flutter package, USER-GUIDE and NOTICE exist');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
