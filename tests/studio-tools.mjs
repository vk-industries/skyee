/* Studio pen (freehand) + eraser tests. */
import { startServer, playwright } from './harness.mjs';
let pass = 0, fail = 0; const ok = (c, m) => { c ? pass++ : fail++; console.log((c ? '  ✔ ' : '  ✖ ') + m); };
const srv = await startServer(); const b = await playwright.chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1360, height: 900 } })).newPage();
const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
await p.goto(srv.url + '#/studio?new=1'); await p.reload(); await p.waitForSelector('svg.canvas', { timeout: 10000 });
const box = async () => (await p.locator('svg.canvas').boundingBox());
const at = async (x, y) => { const c = await box(); return [c.x + c.width * x / 24, c.y + c.height * y / 24]; };
const shapes = () => p.locator('svg.canvas g.content .shp').count();
ok(await p.locator('[data-tool-btn="brush"]').count() === 1 && await p.locator('[data-tool-btn="eraser"]').count() === 1, 'freehand pen and eraser buttons exist');
await p.click('[data-tool-btn="brush"]');
let [x, y] = await at(4, 12); await p.mouse.move(x, y); await p.mouse.down();
for (let i = 0; i <= 20; i++) { const [a, c] = await at(4 + i * 0.8, 12 + Math.sin(i / 3) * 3); await p.mouse.move(a, c); }
await p.mouse.up(); await p.waitForTimeout(150);
ok(await shapes() === 1, 'freehand drag creates one shape');
await p.click('[data-tool-btn="eraser"]');
[x, y] = await at(12, 5); await p.mouse.move(x, y); await p.mouse.down(); [x, y] = await at(12, 19); await p.mouse.move(x, y, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(150);
ok(await shapes() === 2, 'eraser cuts the stroke into two pieces');
await p.keyboard.press('Control+z'); await p.waitForTimeout(150);
ok(await shapes() === 1, 'undo restores the stroke');
await p.click('[data-tool-btn="rect"]'); [x, y] = await at(3, 3); await p.mouse.move(x, y); await p.mouse.down(); [x, y] = await at(8, 8); await p.mouse.move(x, y, { steps: 4 }); await p.mouse.up();
await p.click('[data-tool-btn="eraser"]'); [x, y] = await at(3, 5); await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(150);
ok(await shapes() === 1, 'clicking a rectangle edge with the eraser removes it');
ok(errs.length === 0, 'no script errors ' + errs.join('|'));
console.log(`\n${pass} passed, ${fail} failed`); await b.close(); srv.close(); process.exit(fail ? 1 : 0);
