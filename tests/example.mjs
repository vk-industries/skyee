#!/usr/bin/env node
/* Tests the example project: opens example/html/index.html straight from disk (file://) and also connected to the running library via ?lib=. */
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer, playwright } from './harness.mjs';
import { loadEnv, validate } from '../scripts/env.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ✔', m); } else { fail++; console.log('  ✗', m); } };

console.log('.env validation');
ok(validate(loadEnv('production')).errors.length === 0, 'the shipped .env is valid');
const bad = validate({ VITE_SITE_NAME: '', VITE_COMPANY: 'x', VITE_WEBSITE: 'not-a-url/', VITE_NPM_PACKAGE: 'Bad Name', VITE_EMAIL: 'nope', VITE_PLATFORMS: '{oops' }).errors;
ok(bad.length >= 5, `bad values are rejected with clear messages (${bad.length} problems found)`);
ok(validate({ VITE_SITE_NAME: 'A', VITE_COMPANY: 'B', VITE_WEBSITE: 'https://a.com', VITE_NPM_PACKAGE: 'a' }).errors.length === 0, 'only the 4 required variables are needed');

console.log('Example (plain HTML)');
const srv = await startServer(); const browser = await playwright.chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1200, height: 900 } })).newPage();
const errs = []; page.on('pageerror', (e) => errs.push(e.message));
await page.goto('file://' + join(root, 'example/html/index.html'));
await page.waitForSelector('#status.ok', { timeout: 6000 }).catch(() => {});
ok(await page.locator('#status.ok').count() === 1, 'opens from disk and reports "Connected"');
const maskOk = await page.evaluate(() => /data:image\/svg/.test(getComputedStyle(document.querySelector('.sky-icon-home')).getPropertyValue('--sky-icon-img')));
ok(maskOk, '<i class="sky-icon sky-icon-home"> resolves to the library icon');
const tiles = await page.locator('.tile').count();
ok(tiles >= 190, `lists all ${tiles} icons from the library`);
await page.fill('#q', 'rocket'); ok(await page.locator('.tile').count() >= 1 && await page.locator('.tile').count() < 10, 'search works');
ok(await page.locator('sky-icon svg').count() === 3, '<sky-icon> web component renders');
await page.screenshot({ path: process.env.SHOTS ? join(process.env.SHOTS, 'example-html.png') : '/dev/null' }).catch(() => {});
await page.goto('file://' + join(root, 'example/html/index.html') + '?lib=' + encodeURIComponent(srv.url + 'dist/'));
await page.waitForSelector('#status.ok', { timeout: 6000 }).catch(() => {});
ok(await page.locator('#status.ok').count() === 1 && (await page.locator('#from').innerText()).startsWith(srv.url), '?lib= connects to the live library address');
await page.goto('file://' + join(root, 'example/html/index.html') + '?lib=' + encodeURIComponent(srv.url + 'nope/'));
await page.waitForSelector('#status.bad', { timeout: 6000 }).catch(() => {});
ok(await page.locator('#status.bad').count() === 1, 'a wrong library address shows a clear red message');
ok(!errs.length, 'no page errors');

console.log('Example (React) files');
import { readFileSync, existsSync } from 'node:fs';
const idx = readFileSync(join(root, 'example/react/index.html'), 'utf8');
ok(/%VITE_SKYEE_ICONS_URL%skyee-icons\.min\.css/.test(idx) && /VITE_SKYEE_ICONS_URL=/.test(readFileSync(join(root, 'example/react/.env'), 'utf8')), 'React example reads the library address from .env');
ok(existsSync(join(root, 'example/react/public/skyee-icons/icons.json')) && existsSync(join(root, 'example/html/skyee-icons/skyee-icons.min.css')), 'both examples hold a fresh copy of the library');
await browser.close(); srv.close();
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
