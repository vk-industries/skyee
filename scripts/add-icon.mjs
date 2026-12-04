#!/usr/bin/env node
/**
 * Add one or more SVG files to the icon library (src/icons-data.js), then rebuild public/dist/.
 *
 *   node scripts/add-icon.mjs submissions/rocket-launch.svg --category life --tags "launch startup"
 *   node scripts/add-icon.mjs submissions/*.svg                 (name/category/tags come from the file)
 *
 * Options
 *   --category <name>   category (default: data-sky-category in the SVG, else "misc")
 *   --tags "<words>"    search words  (default: data-sky-tags in the SVG)
 *   --name <name>       icon name (single file only; default: data-sky-name or the file name)
 *   --force             replace an existing icon with the same name
 *   --dry-run           show what would happen, change nothing
 *   --no-build          do not run scripts/build-icons.mjs afterwards
 *
 * Files exported from the Skyee Studio ("Send to Skyee team") already contain name/category/tags.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dataFile = join(root, 'src/icons-data.js');

const argv = process.argv.slice(2);
const opt = { category: null, tags: null, name: null, force: false, dry: false, build: true };
const files = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--category') opt.category = argv[++i];
  else if (a === '--tags') opt.tags = argv[++i];
  else if (a === '--name') opt.name = argv[++i];
  else if (a === '--force') opt.force = true;
  else if (a === '--dry-run') opt.dry = true;
  else if (a === '--no-build') opt.build = false;
  else if (a.startsWith('--')) { console.error(`Unknown option ${a}`); process.exit(2); }
  else files.push(a);
}
if (!files.length) { console.error('Usage: node scripts/add-icon.mjs <file.svg…> [--category c] [--tags "a b"] [--name n] [--force] [--dry-run]'); process.exit(2); }
if (opt.name && files.length > 1) { console.error('--name can only be used with a single file.'); process.exit(2); }

const NAME_OK = /^[a-z0-9][a-z0-9-]{0,39}$/;
const ALLOWED = new Set(['g', 'path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon']);
const ATTR_OK = /^(d|x|y|x1|y1|x2|y2|cx|cy|r|rx|ry|width|height|points|transform|fill|stroke|stroke-width|stroke-linecap|stroke-linejoin|stroke-miterlimit|stroke-dasharray|stroke-dashoffset|fill-rule|clip-rule|opacity|fill-opacity|stroke-opacity)$/;
const num = (v) => String(+(+v).toFixed(2));

function attrsOf(str) {
  const out = {}; const re = /([a-zA-Z_:][\w:.-]*)\s*=\s*("([^"]*)"|'([^']*)')/g; let m;
  while ((m = re.exec(str))) out[m[1]] = m[3] ?? m[4];
  return out;
}

/** Convert an arbitrary SVG document into the library's inner markup (stroke-icon conventions). */
function toMarkup(svgText, label) {
  const open = svgText.match(/<svg\b([^>]*)>/i);
  if (!open) throw new Error(`${label}: no <svg> element found`);
  const root = attrsOf(open[1]);
  let body = svgText.slice(open.index + open[0].length, svgText.lastIndexOf('</svg>'));
  body = body.replace(/<!--[\s\S]*?-->/g, '').replace(/<(defs|title|desc|metadata|style|script)\b[\s\S]*?<\/\1>/gi, '');
  const vb = (root.viewBox || '').trim().split(/[\s,]+/).map(parseFloat);
  const k = vb.length === 4 && vb[2] > 0 ? 24 / vb[2] : 1;
  const rootFill = root.fill ?? 'black';
  const rootStroke = root.stroke ?? 'none';
  const stack = [{ fill: rootFill, stroke: rootStroke }];
  let out = '';
  const re = /<(\/?)([a-zA-Z][\w:-]*)([^>]*?)(\/?)>/g; let m;
  while ((m = re.exec(body))) {
    const [, closing, tagRaw, rest, selfClose] = m; const tag = tagRaw.toLowerCase();
    if (!ALLOWED.has(tag)) continue;
    if (closing) { if (tag === 'g') { stack.pop(); out += '</g>'; } continue; }
    const a = attrsOf(rest), cur = stack[stack.length - 1];
    const fill = a.fill ?? cur.fill, stroke = a.stroke ?? cur.stroke;
    let attrs = '';
    for (const [n, v] of Object.entries(a)) {
      if (!ATTR_OK.test(n) || /url\s*\(|javascript:|expression\(/i.test(v)) continue;
      if (n === 'fill' || n === 'stroke') continue; // normalised below
      attrs += ` ${n}="${v.replace(/"/g, '&quot;')}"`;
    }
    if (tag === 'g') {
      stack.push({ fill, stroke }); out += `<g${attrs}>`; if (selfClose) { stack.pop(); out = out.replace(/<g([^>]*)>$/, '<g$1/>'); } continue;
    }
    const f = fill !== 'none' && fill !== 'transparent', s = stroke !== 'none';
    if (f) attrs += /var\(/.test(fill) ? ` fill="${fill}"` : ' fill="currentColor"';
    if (!s) attrs += ' stroke="none"'; else if (/var\(/.test(stroke)) attrs += ` stroke="${stroke}"`;
    out += `<${tag}${attrs}/>`;
  }
  if (!out.trim()) throw new Error(`${label}: no drawable shapes found`);
  if (Math.abs(k - 1) > 0.01) { out = `<g transform="scale(${num(k)})">${out}</g>`; console.warn(`  ! ${label}: viewBox is not 24 — wrapped in scale(${num(k)}). Check how it looks.`); }
  if (root['stroke-width'] && +root['stroke-width'] * k !== 2) console.warn(`  ! ${label}: stroke width ${root['stroke-width']} differs from the library standard (2).`);
  return { markup: out, meta: root };
}

let src = readFileSync(dataFile, 'utf8');
const existing = new Set([...src.matchAll(/^\s*'([a-z0-9-]+)\|/gm)].map((m) => m[1]));
const lines = []; let added = 0, skipped = 0;

for (const f of files) {
  try {
    const text = readFileSync(f, 'utf8');
    const { markup, meta } = toMarkup(text, basename(f));
    const name = (opt.name || meta['data-sky-name'] || basename(f).replace(/\.svg$/i, '')).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    const category = (opt.category || meta['data-sky-category'] || 'misc').toLowerCase().replace(/[^a-z0-9-]+/g, '-');
    const tags = (opt.tags ?? meta['data-sky-tags'] ?? '').toLowerCase().replace(/[|']/g, ' ').trim().replace(/\s+/g, ' ');
    if (!NAME_OK.test(name)) throw new Error(`"${name}" is not a valid icon name (a–z, 0–9, dashes)`);
    if (existing.has(name) && !opt.force) { console.log(`  = ${name}: already exists (use --force to replace)`); skipped++; continue; }
    const line = `    '${name}|${category}|${tags || name}|${markup.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}',`;
    if (existing.has(name)) src = src.replace(new RegExp(`^\\s*'${name}\\|.*$`, 'm'), line);
    else lines.push(line);
    existing.add(name); added++;
    console.log(`  + ${name}  [${category}]  ${tags}`);
  } catch (e) { console.error(`  ✗ ${f}: ${e.message}`); skipped++; }
}

if (lines.length) {
  const marker = '\n  ];';
  const at = src.lastIndexOf(marker);
  if (at < 0) { console.error('Could not find the end of the icon array in src/icons-data.js'); process.exit(1); }
  const header = src.includes('Added with scripts/add-icon.mjs') ? '' : '\n    /* ───────────── Added with scripts/add-icon.mjs ───────────── */';
  src = src.slice(0, at) + header + '\n' + lines.join('\n') + src.slice(at);
}
console.log(`${opt.dry ? '[dry run] ' : ''}${added} added/updated, ${skipped} skipped.`);
if (!opt.dry && added) {
  writeFileSync(dataFile, src);
  if (opt.build) execFileSync(process.execPath, [join(root, 'scripts/build-icons.mjs')], { stdio: 'inherit' });
}
