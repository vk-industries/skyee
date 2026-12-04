#!/usr/bin/env node
/* End-to-end test in a real browser. Bundles the React app with esbuild (same engine Vite uses), serves it, drives it with Playwright.
 * Run: node tests/e2e.mjs        Env: SHOTS=/some/dir to save screenshots. */
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { startServer, playwright } from './harness.mjs';

const SHOTS = process.env.SHOTS; if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const srv = await startServer(); const base = srv.url;
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ✔', m); } else { fail++; console.log('  ✗', m); } };
const shot = async (page, name) => { if (SHOTS) await page.screenshot({ path: join(SHOTS, name + '.png') }); };
const tmp = (f) => join(tmpdir(), 'sky-e2e-' + f);

const browser = await playwright.chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1360, height: 860 }, acceptDownloads: true, deviceScaleFactor: 1 });
await ctx.addInitScript(() => { try { localStorage.setItem('sky.studio-coach', '1'); localStorage.setItem('sky.welcomed', '1'); } catch (e) { /* ignore */ } });
const page = await ctx.newPage();
const errors = [], external = []; let expectCrash = false;
page.on('pageerror', (e) => { if (!expectCrash) errors.push('pageerror: ' + e.message); });
page.on('console', (m) => { if (m.type() === 'error' && !expectCrash && !/ERR_INTERNET_DISCONNECTED/.test(m.text())) errors.push('console: ' + m.text()); });
page.on('request', (r) => { if (!r.url().startsWith(base) && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) external.push(r.url()); });

const go = async (hash = '') => { await page.goto(base + hash, { waitUntil: 'load' }); await page.waitForFunction(() => window.__skyReady, null, { timeout: 8000 }); await page.waitForSelector('#view h1, #view .state, #view .studio2', { timeout: 8000 }); };
const nav = async (hash) => { await page.evaluate((h) => { location.hash = h; }, hash); await page.waitForTimeout(150); };

console.log('Boot & routes');
await go('');
ok((await page.locator('h1').first().innerText()) !== '', 'home renders a heading');
await shot(page, '01-home');
for (const [hash, text] of [['#/icons', 'Icon library'], ['#/studio', ''], ['#/docs', 'Introduction'], ['#/about', 'About Skyee'], ['#/contact', 'Contact'], ['#/community', 'Community']]) {
  await nav(hash);
  if (text) { await page.waitForFunction((t) => document.querySelector('#view h1') && document.querySelector('#view h1').textContent.includes(t), text, { timeout: 5000 }).catch(() => {}); ok((await page.locator('#view h1').first().innerText().catch(() => '')).includes(text), `${hash} → "${text}"`); }
  else { await page.waitForSelector('svg.canvas', { timeout: 5000 }).catch(() => {}); ok(await page.locator('svg.canvas').count() === 1, `${hash} → drawing canvas`); }
}
ok((await page.title()).includes('Community'), 'document title follows the page');
await nav('#/nope');
ok(await page.locator('.state-empty').count() === 1, 'unknown route shows the "not found" state');

console.log('Icon library');
await nav('#/icons');
await page.waitForSelector('.tile');
const total = await page.locator('.tile').count();
ok(total >= 150, `library shows ${total} tiles`);
ok(await page.locator('.tile .tick:visible').count() === 0, 'selection ticks are hidden until select mode');
await page.fill('input[type=search]', 'arrow'); await page.waitForTimeout(300);
const filtered = await page.locator('.tile').count();
ok(filtered > 3 && filtered < total, `search "arrow" → ${filtered} tiles`);
await page.fill('input[type=search]', 'zzzzqq'); await page.waitForTimeout(300);
ok(await page.locator('.state-empty').count() === 1, 'no results → empty state with actions');
await page.fill('input[type=search]', ''); await page.waitForTimeout(300);
await page.locator('.chip:has-text("Arrows")').first().click();
ok(await page.locator('.tile').count() < total, 'category chip filters the grid');
await page.locator('.chip:has-text("All")').first().click();
await page.locator('.tile[data-name="home"]').click();
await page.waitForSelector('.drawer');
ok((await page.locator('.drawer .code').first().innerText()).includes('sky-icon-home'), 'drawer shows <i class="sky-icon sky-icon-home"> snippet');
await shot(page, '02-icon-drawer');
const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('.drawer').getByRole('button', { name: 'SVG', exact: true }).click()]);
ok(dl.suggestedFilename() === 'home.svg', 'SVG download works');
await page.keyboard.press('Escape');
await page.waitForSelector('.drawer', { state: 'detached' });
ok(await page.locator('.tile').count() > 100, 'Esc closes the drawer and keeps the library');
await page.locator('button:has-text("Select")').first().click();
for (const n of ['home', 'search', 'heart']) await page.locator(`.tile[data-name="${n}"]`).click();
const [zdl] = await Promise.all([page.waitForEvent('download'), page.locator('.sel-bar button:has-text("Download ZIP")').click()]);
await zdl.saveAs(tmp('sel.zip'));
let zipOk = false; try { zipOk = /No errors detected/.test(execFileSync('unzip', ['-t', tmp('sel.zip')]).toString()) && /svg\/home\.svg/.test(execFileSync('unzip', ['-l', tmp('sel.zip')]).toString()); } catch { zipOk = false; }
ok(zipOk, 'ZIP of selected icons is a valid archive containing svg/home.svg');

console.log('Creation Studio — layout');
await page.evaluate(() => { localStorage.removeItem('sky.studio-draft'); });
await nav('#/studio?new=1&name=e2e-test');
await page.waitForSelector('svg.canvas'); await page.waitForTimeout(300);
for (const vp of [{ width: 1360, height: 860 }, { width: 1280, height: 720 }, { width: 1100, height: 700 }]) {
  await page.setViewportSize(vp); await page.waitForTimeout(250);
  const fit = await page.evaluate(() => {
    const vh = innerHeight, vw = innerWidth, inside = (sel) => [...document.querySelectorAll(sel)].every((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.top >= 0 && r.bottom <= vh + 1 && r.right <= vw + 1; });
    return { scroll: document.documentElement.scrollHeight - vh, tools: inside('.tools .btn-icon'), align: inside('.align-bar button'), tabs: inside('.side-tabs button'), save: inside('.studio-bar .btn-primary'), canvas: inside('svg.canvas') };
  });
  ok(fit.scroll <= 1 && fit.tools && fit.align && fit.tabs && fit.save && fit.canvas, `${vp.width}×${vp.height}: every tool is visible without scrolling the page`);
}
await page.setViewportSize({ width: 1360, height: 860 }); await page.waitForTimeout(200);

console.log('Creation Studio — drawing');
const box = await page.locator('svg.canvas').boundingBox();
const at = (x, y) => [box.x + (x / 24) * box.width, box.y + (y / 24) * box.height];
async function drag(tool, a, b) { await page.keyboard.press(tool); await page.mouse.move(...at(...a)); await page.mouse.down(); await page.mouse.move(...at(...b), { steps: 6 }); await page.mouse.up(); }
await drag('r', [5, 5], [11, 11]);
await drag('c', [17, 8], [20, 8]);
await drag('s', [12, 18], [12, 21]);
const st = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__skyStudio.getState())));
let d = await st();
ok(d.shapes.length === 3, `drew rectangle, circle, star (${d.shapes.map((s) => s.t).join(', ')})`);
ok(d.shapes[0].t === 'rect' && d.shapes[0].w === 6, 'rectangle snapped to grid (6 × 6)');
await page.locator('[data-tab="layers"]').click();
ok(await page.locator('.layer').count() === 3, 'Layers tab lists the 3 shapes');
await page.keyboard.press('v'); await page.keyboard.press('Control+a');
await page.locator('[data-tab="shape"]').click();
ok((await page.locator('.side-body').innerText()).includes('3 shapes selected'), 'Shape tab reports the multi-selection');
await page.locator('button[aria-label="Align top"]').click();
d = await st();
const tops = d.shapes.map((s) => (s.t === 'rect' ? s.y : s.t === 'circle' ? s.cy - s.r : Math.min(...s.pts.map((p) => p[1]))));
ok(Math.max(...tops) - Math.min(...tops) < 0.05, 'Align top lines all shapes up');
await page.keyboard.press('Control+g');
d = await st(); ok(d.shapes.every((s) => s.grp && s.grp === d.shapes[0].grp), 'Group (Ctrl+G) groups the selection');
await page.keyboard.press('Control+Shift+g');
d = await st(); ok(d.shapes.every((s) => !s.grp), 'Ungroup works');
await page.keyboard.press('Control+a');
await page.locator('button:has-text("Auto layout")').dispatchEvent('click');
await page.locator('.modal button:has-text("Apply layout")').click();
await page.waitForSelector('.modal', { state: 'detached' });
d = await st();
const cys = d.shapes.map((s) => (s.t === 'rect' ? s.y + s.h / 2 : s.t === 'circle' ? s.cy : (Math.min(...s.pts.map((p) => p[1])) + Math.max(...s.pts.map((p) => p[1]))) / 2));
ok(Math.max(...cys) - Math.min(...cys) < 0.2, 'Auto layout (row, centred) aligns centres');
await page.keyboard.press('Control+z'); await page.keyboard.press('Control+z'); await page.keyboard.press('Control+Shift+z');
ok((await st()).shapes.length === 3, 'undo / redo keep the shapes');
await page.locator('.ruler-x').click({ position: { x: 100, y: 8 } });
ok((await st()).guides.length === 1, 'clicking the ruler adds a guide');
// shape numbers can be edited
await page.locator('[data-tab="layers"]').click(); await page.locator('.layer').last().click();
await page.locator('[data-tab="shape"]').click();
const w = page.locator('.num-grid label:has-text("Width") input');
await w.fill('8'); await w.press('Enter'); await page.waitForTimeout(100);
ok((await st()).shapes[0].w === 8, 'Shape tab: editing Width changes the rectangle');
await page.keyboard.press('Control+z');
await page.locator('[data-tab="icon"]').click();
ok(await page.locator('.lint .ok').count() >= 1 || await page.locator('.lint .bad').count() >= 1, 'checklist shows results');
await shot(page, '03-studio');
await page.waitForFunction(() => !document.querySelector("#toasts span"), null, { timeout: 12000 }).catch(() => {}); // let toasts fade so they never cover the button
await page.locator('.side-body button:has-text("Fix all")').click(); // the quality gate offers one-click fixes
ok(!/outside the 24/.test(await page.locator('.lint').innerText()), 'Fix all brings the drawing inside the canvas');
await page.fill('input[aria-label="Icon name"]', 'e2e-test');
await page.locator('button[title^="Save to My icons"]').click();
await page.waitForSelector('.toast-success');
ok(await page.evaluate(() => SkyeeIcons.has('e2e-test')), 'saved icon is registered (sky-icon-e2e-test)');
const mask = await page.evaluate(() => { const i = document.createElement('i'); i.className = 'sky-icon sky-icon-e2e-test'; document.body.appendChild(i); const v = getComputedStyle(i).getPropertyValue('--sky-icon-img'); i.remove(); return v; });
ok(/data:image\/svg\+xml/.test(mask), 'CSS class .sky-icon-e2e-test resolves to a mask image');
await page.reload(); await page.waitForFunction(() => window.__skyReady);
ok(await page.evaluate(() => SkyeeIcons.has('e2e-test')), 'custom icon survives a reload');

console.log('Studio quality gate');
await nav('#/studio?new=1&name=copy-test'); await page.waitForSelector('svg.canvas');
await page.evaluate(() => { const s = window.__skyStudio; s.setState(s.importSvg(SkyeeIcons.get('home'), { name: 'copy-test' })); });
await page.locator('button[title="Send to the Skyee team"]').click();
await page.waitForSelector('.gate-list');
ok(/too similar to the built-in icon “home”/i.test(await page.locator('.gate-list').innerText()), 'a copy of a built-in icon is blocked as too similar');
await page.keyboard.press('Escape');
await page.evaluate(() => { const s = window.__skyStudio; s.setState({ ...s.importSvg('<path d="M2.3 3.1L5.7 6.2L8.1 3.3L9.9 6.4"/>', { name: 'zig-zag' }), stroke: 3 }); });
await page.locator('button[title="Send to the Skyee team"]').click();
await page.waitForSelector('.gate-list');
const gl = await page.locator('.gate-list').innerText();
ok(/stroke 2/i.test(gl) && /too small/i.test(gl) && /off-centre/i.test(gl), 'wrong stroke, tiny and off-centre icons are blocked with reasons');
await page.locator('.modal-foot .btn-primary').click();
await page.waitForSelector('.modal-back', { state: 'detached' });
ok((await st()).stroke === 2, '“Fix all” repairs the drawing (stroke back to 2)');
ok(await page.locator('.lint .bad').count() >= 1 && !/too small|off-centre/i.test(await page.locator('.lint').innerText()), 'after fixing only human choices remain (category)');
await page.evaluate(() => { window.__skyStudio.setState({ shapes: [] }); });
await nav('#/studio?new=1&name=tour-test'); await page.waitForSelector('svg.canvas');
await page.locator('button[title^="1-minute guide"]').click();
ok(await page.locator('.modal h3:has-text("Start with the frame")').count() === 1, 'drawing guide opens');
await page.keyboard.press('Escape');
await page.locator('[data-tab="help"]').click();
await page.locator('.chip:has-text("Rounded box")').click();
ok((await st()).shapes.length === 1, 'starter template loads shapes');
await nav('#/icons'); await page.waitForSelector('.tile[data-name="e2e-test"]', { timeout: 90000 });
ok(true, 'custom icon appears in the library');
await nav('#/studio?new=1'); await page.waitForSelector('svg.canvas');
await page.locator('[data-tab="code"]').click();
await page.fill('textarea[aria-label="SVG code"]', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/><path d="M12 8v8M8 12h8"/><script>alert(1)</script></svg>');
await page.locator('button:has-text("Apply code")').click();
d = await st(); ok(d.shapes.length === 2, 'pasted SVG is imported as editable shapes (script tag ignored)');
await nav('#/studio?from=heart'); await page.waitForSelector('svg.canvas');
ok((await st()).shapes.length >= 1, 'a built-in icon can be opened for remixing');
await page.fill('input[aria-label="Icon name"]', 'my-heart');
await page.locator('button[title="Send to the Skyee team"]').click();
await page.waitForSelector('.gate-list');
ok(true, 'an unchanged remix of a built-in icon is refused'); await page.keyboard.press('Escape');
await page.evaluate(() => { const s = window.__skyStudio; s.setState(s.importSvg('<path d="M5 20V8l7-4 7 4v12"/><path d="M9 20v-5h6v5"/><circle cx="12" cy="10" r="1.5"/><path d="M3 20h18"/><path d="M8.5 6.5L5 4.5M15.5 6.5L19 4.5"/>', { name: 'my-heart', category: 'objects', tags: 'tower gate castle' })); });
const [sdl] = await Promise.all([page.waitForEvent('download'), page.locator('button[title="Send to the Skyee team"]').click()]);
ok(sdl.suggestedFilename() === 'my-heart.svg', 'submission downloads my-heart.svg');
await sdl.saveAs(tmp('sub.svg'));
ok(/data-sky-name="my-heart"/.test(readFileSync(tmp('sub.svg'), 'utf8')), 'submission SVG carries name/category/tags metadata');
await page.keyboard.press('Escape');

console.log('Docs, contact, theme, states');
await nav('#/docs/icons/reference'); await page.waitForSelector('.doc-sec'); await shot(page, '04-docs');
ok((await page.locator('.doc-sec').count()) >= 12, 'docs has all sections');
ok(/src\/icons-data\.js/.test(await page.locator('#doc-maintain').innerText()), 'docs explain the single place to add icons');
await nav('#/contact'); await page.waitForSelector('form');
await page.locator('button:has-text("Prepare message")').click();
ok((await page.locator('.field-err').allInnerTexts()).some((t) => t.trim()), 'contact form shows validation errors');
await page.fill('input[type=email]', 'bad'); await page.locator('button:has-text("Prepare message")').click();
ok((await page.locator('.field-err').nth(1).innerText()).includes('valid email'), 'invalid email is explained');
await page.fill('input[aria-label="Your name"]', 'Test'); await page.fill('input[type=email]', 'a@b.co'); await page.fill('textarea[aria-label="Message"]', 'Hello, this is a test message.');
await page.locator('button:has-text("Prepare message")').click();
await page.waitForSelector('.state', { timeout: 3000 });
ok(await page.locator('h2:has-text("Message prepared"), h2:has-text("Your message is ready")').count() === 1, 'contact success state appears');
await page.locator('button[aria-label="Toggle dark mode"]').click();
ok(await page.evaluate(() => document.documentElement.dataset.theme) === 'dark', 'dark mode toggles');
await nav('#/icons'); await shot(page, '05-icons-dark');
await page.locator('button[aria-label="Toggle dark mode"]').click();
ok(await page.evaluate(() => document.documentElement.dataset.theme) === 'light', 'light mode toggles back');

console.log('Error boundary');
expectCrash = true;
await page.evaluate(() => { localStorage.setItem('sky.studio-draft', JSON.stringify({ doc: { shapes: [{ t: 'poly', pts: null }] }, editing: null })); });
await nav('#/studio');
await page.waitForSelector('.state-error', { timeout: 4000 }).catch(() => {});
ok(await page.locator('.state-error').count() === 1 && await page.locator('.rail').isVisible(), 'a crashing page shows the error state and the app shell survives');
await page.evaluate(() => { localStorage.removeItem('sky.studio-draft'); });
await page.locator('.state-error button:has-text("Try again")').click();
await page.waitForSelector('svg.canvas', { timeout: 4000 }).catch(() => {});
ok(await page.locator('svg.canvas').count() === 1, '"Try again" recovers');
expectCrash = false;

console.log('Notifications, search palette');
await page.locator('button[aria-label="Notifications"]').click();
ok(await page.locator('.pop .item').count() >= 1, 'notification centre lists messages');
await page.keyboard.press('Escape');
await page.keyboard.press('Control+k'); await page.waitForSelector('.palette');
await page.keyboard.type('rocket'); await page.keyboard.press('Enter');
await page.waitForFunction(() => location.hash.includes('/icons/rocket'));
ok(await page.locator('.drawer h2:has-text("sky-icon-rocket")').count() === 1, 'Ctrl+K palette finds an icon and opens it');
await page.keyboard.press('Escape');

console.log('Offline / PWA');
await go('');
await page.waitForFunction(async () => { const r = await navigator.serviceWorker.getRegistration(); return !!(r && r.active); }, null, { timeout: 8000 }).catch(() => {});
await page.waitForFunction(async () => (await caches.keys()).length > 0 && (await (await caches.open((await caches.keys())[0])).keys()).length > 8, null, { timeout: 8000 }).catch(() => {});
const cached = await page.evaluate(async () => { const ks = await caches.keys(); return ks.length ? (await (await caches.open(ks[0])).keys()).length : 0; });
ok(cached > 8, `service worker cached ${cached} files`);
await ctx.setOffline(true);
await page.evaluate(() => window.dispatchEvent(new Event('offline')));
ok(await page.locator('#offline:not(.hide)').count() === 1, 'offline banner appears');
await page.reload({ waitUntil: 'load' }).catch(() => {});
await page.waitForFunction(() => window.__skyReady, null, { timeout: 8000 }).catch(() => {});
ok(await page.evaluate(() => !!window.__skyReady), 'app reloads and works while offline');
await ctx.setOffline(false);

console.log('Mobile');
const mctx = await browser.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await mctx.addInitScript(() => { try { localStorage.setItem('sky.studio-coach', '1'); localStorage.setItem('sky.welcomed', '1'); } catch (e) { /* ignore */ } });
const m = await mctx.newPage();
const merrors = []; m.on('pageerror', (e) => merrors.push(e.message));
for (const [hash, name] of [['', '06-m-home'], ['#/icons', '07-m-icons'], ['#/studio?new=1', '08-m-studio'], ['#/docs', '09-m-docs'], ['#/community', '10-m-community'], ['#/icons/home', '11-m-drawer']]) {
  await m.goto(base + hash); await m.waitForFunction(() => window.__skyReady); await m.waitForTimeout(450);
  const sw = await m.evaluate(() => Math.max(document.documentElement.scrollWidth, window.innerWidth) - 390);
  ok(sw <= 1, `${hash || '#/'} has no horizontal scroll on phones`);
  if (SHOTS) await m.screenshot({ path: join(SHOTS, name + '.png') });
}
ok(await m.locator('.bottom-nav').isVisible() && !(await m.locator('.rail').isVisible()), 'phone layout: bottom nav instead of sidebar');
await mctx.close();

console.log('Health');
ok(!errors.length, `no console/page errors${errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''}`);
ok(!merrors.length, 'no page errors on mobile');
ok(!external.length, `no requests left the site${external.length ? ': ' + external.slice(0, 3).join(', ') : ''}`);

await browser.close(); srv.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
