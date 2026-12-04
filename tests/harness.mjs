/* Test harness: bundles the React app with esbuild (Vite's own bundler), serves it with a tiny static server.
   Used by tests/e2e.mjs. `npm install` brings esbuild together with Vite. */
import { createRequire } from 'node:module';
import { mkdtempSync, cpSync, readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnv, browserEnv } from '../scripts/env.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const req = createRequire(import.meta.url);
function load(name, fallbacks) {
  for (const p of [name, ...fallbacks]) { try { return req(p); } catch (e) { /* try next */ } }
  throw new Error(`Cannot find "${name}". Run: npm install`);
}
export const esbuild = load('esbuild', ['/opt/npm-tools/node_modules/esbuild']);
export const playwright = load('playwright', ['/home/claude/.npm-global/lib/node_modules/playwright', '/opt/npm-tools/node_modules/playwright']);
const NODE_PATHS = ['/home/claude/.npm-global/lib/node_modules', '/opt/npm-tools/node_modules'];
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.webm': 'video/webm', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.xml': 'application/xml', '.txt': 'text/plain' };

/** entry: path (relative to project root) of the module to bundle, default src/main.jsx. Returns { url, close, dir }. */
export async function startServer({ entry = 'src/main.jsx', html = 'index.html' } = {}) {
  const out = mkdtempSync(join(tmpdir(), 'sky-react-'));
  cpSync(join(root, 'public'), out, { recursive: true });
  await esbuild.build({
    entryPoints: [join(root, entry)], bundle: true, outfile: join(out, 'static/main.js'), format: 'esm', jsx: 'automatic', target: 'es2020',
    loader: { '.png': 'dataurl', '.svg': 'dataurl', '.jpg': 'dataurl' }, nodePaths: NODE_PATHS, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': JSON.stringify(browserEnv(loadEnv('production'), JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version)) }, logLevel: 'error',
  });
  const ENVV = loadEnv('production');
  let page = readFileSync(join(root, html), 'utf8').replace(/%(VITE_[A-Z_]+)%/g, (m, k) => ENVV[k] ?? m).replace(/<script type="module" src="[^"]+"><\/script>/, '<link rel="stylesheet" href="/static/main.css"><script type="module" src="/static/main.js"></script>');
  if (!existsSync(join(out, 'static/main.css'))) page = page.replace('<link rel="stylesheet" href="/static/main.css">', '');
  writeFileSync(join(out, 'index.html'), page);
  const srv = createServer((q, r) => {
    let f = join(out, decodeURIComponent(q.url.split('?')[0]));
    if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
    if (!existsSync(f)) { r.writeHead(404); r.end('not found'); return; }
    r.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f));
  }).listen(0);
  return { url: `http://localhost:${srv.address().port}/`, dir: out, close: () => srv.close() };
}
