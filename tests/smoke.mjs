import { startServer, playwright } from './harness.mjs';
const srv = await startServer();
const browser = await playwright.chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errs = [];
page.on('pageerror', (e) => errs.push('PAGEERR ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
await page.goto(srv.url + '/#/studio?new=1');
await page.waitForFunction(() => window.__skyReady, null, { timeout: 8000 }).catch(() => errs.push('NOT READY'));
await page.waitForTimeout(600);
const out = process.argv[2] || '/tmp/claude-0/shots';
await page.screenshot({ path: out + '/studio.png' });
const sc = await page.evaluate(() => ({ doc: document.documentElement.scrollHeight, win: innerHeight, body: document.body.scrollHeight }));
console.log(JSON.stringify(sc));
for (const r of ['', 'icons', 'docs', 'community', 'about', 'contact']) { await page.goto(srv.url + '/#/' + r); await page.waitForTimeout(300); await page.screenshot({ path: `${out}/p-${r || 'home'}.png` }); }
console.log(errs.join('\n') || 'no errors');
await browser.close(); srv.close();
