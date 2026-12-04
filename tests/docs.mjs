/* Docs site test: every docs page renders, previews load, search works, no console errors, no sideways scroll on phones; ad slot is wired on every route. */
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer, playwright } from './harness.mjs';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ✔ ' + m); } else { fail++; console.log('  ✖ ' + m); } };

const app = readFileSync(join(root, 'src/App.jsx'), 'utf8');
ok(/<Ad key=\{route\.name\}/.test(app), 'ad slot is rendered on every route (one <Ad> in the layout)');
const docs = readFileSync(join(root, 'src/lib/skyee-docs.js'), 'utf8');
for (const s of ['getting-started', 'guides', 'customize', 'layout', 'content', 'forms', 'helpers', 'utilities']) ok(docs.includes(`id: '${s}'`), `docs section "${s}" exists`);
for (const u of ['layout', 'flex-grid', 'color', 'sizing', 'spacing', 'type', 'borders', 'interactions', 'effects']) ok(docs.includes(`U('${u}'`), `utilities page "${u}" exists`);
const css = readFileSync(join(root, 'public/ui/skyee.css'), 'utf8');
ok(!/\.sky-[a-z-]+[^{]*\{[^}]*!important/.test(css.replace(/@media \(prefers-reduced-motion[\s\S]*?\n/, '').replace(/\.sky-offcanvas\.sky-show[^\n]*\n/, '')), 'no !important in components or utilities');

const srv = await startServer(); const b = await playwright.chromium.launch();
const errs = [];
const hashes = [];
{ // collect every docs page from the sidebar
  const c = await b.newContext({ viewport: { width: 1360, height: 860 } }); const p = await c.newPage();
  p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(srv.url + '#/docs'); await p.reload(); await p.waitForSelector('.sd-side a');
  for (const h of await p.locator('.sd-side .sd-group a').evaluateAll((a) => a.map((x) => x.getAttribute('href')))) hashes.push(h);
  ok(hashes.length >= 55, `docs sidebar lists ${hashes.length} pages`);
  let empty = 0;
  for (const h of hashes) { await p.goto(srv.url + h); await p.waitForSelector(".sd-main h1, .doc-sec, .sd-main h2", { timeout: 6000 }).catch(() => { empty++; console.log("   no heading:", h); }); }
  ok(empty === 0, 'every docs page renders a heading');
  await p.goto(srv.url + '#/docs/layout/grid'); await p.waitForSelector('.sd-demo iframe');
  const fr = p.frameLocator('.sd-demo iframe').first();
  ok(await fr.locator('.sky-grid').first().isVisible(), 'live preview renders Skyee markup');
  await p.fill('.sd-search input', 'flex'); ok((await p.locator('.sd-side .sd-group a').count()) >= 1, 'docs search finds pages');
  await p.fill('.sd-search input', '');
  await p.click('.sd-pn .sd-next'); ok(/#\/docs\/layout\/auto-grid/.test(await p.evaluate(() => location.hash)), 'Next button moves to the next page');
  for (const r of ['#/', '#/download', '#/guide', '#/community']) { await p.goto(srv.url + r); await p.waitForTimeout(400); ok(await p.locator('h1').first().isVisible(), `page ${r} renders`); }
  await c.close();
}
{ // phone
  const c = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await c.newPage();
  p.on('pageerror', (e) => errs.push(String(e)));
  for (const h of ['#/docs/getting-started/install', '#/docs/utilities/spacing', '#/docs/components/buttons', '#/download', '#/guide']) {
    await p.goto(srv.url + h); await p.reload(); await p.waitForTimeout(900);
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `no sideways scroll on phone: ${h}`);
  }
  await p.goto(srv.url + '#/docs/forms/inputs'); await p.click('.sd-menu'); ok(await p.locator('.sd-side.open').isVisible(), 'docs menu opens on phone');
  await c.close();
}
ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs[0] : ''));
await b.close(); srv.close && srv.close();
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
