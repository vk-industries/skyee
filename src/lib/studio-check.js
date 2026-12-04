/* Skyee — Studio quality gate
 * Pure rules (no DOM state) that decide whether an icon may be saved or sent to the team,
 * plus a raster "too similar to an existing icon" check. The Studio supplies bounding boxes. */
import { SkyeeIcons } from './skyee-icons.js';

const MAX_MARKUP = 4000, GRID = 0.5;
export const MAX_SHAPES = 14, BLOCK = 0.92, WARN = 0.8;

function onGrid(v) { return Math.abs(v / GRID - Math.round(v / GRID)) < 0.001; }
function nums(sh) {
  switch (sh.t) {
    case 'rect': return [sh.x, sh.y, sh.w, sh.h];
    case 'circle': return [sh.cx, sh.cy, sh.r];
    case 'ellipse': return [sh.cx, sh.cy, sh.rx, sh.ry];
    case 'line': return [sh.x1, sh.y1, sh.x2, sh.y2];
    case 'poly': return [].concat(...sh.pts);
    default: return [];
  }
}
export function degenerate(sh) {
  switch (sh.t) {
    case 'rect': return !(sh.w > 0.2 && sh.h > 0.2);
    case 'circle': return !(sh.r > 0.2);
    case 'ellipse': return !(sh.rx > 0.2 && sh.ry > 0.2);
    case 'line': return Math.hypot(sh.x2 - sh.x1, sh.y2 - sh.y1) < 0.3;
    case 'poly': return sh.pts.length < 2 || (sh.pts.length < 3 && sh.closed);
    default: return !/[0-9]/.test(sh.d || '');
  }
}
export function direct(sh) { return sh.t !== 'path' && !sh.tf; }

/** issue: { id, lvl:'err'|'warn', scope:'save'|'send', msg, fix } — scope 'save' blocks Save and Send, 'send' blocks Send only */
export function analyze(doc, boxes, nameState, markup) {
  const out = [], n = doc.shapes.length, pad = doc.stroke / 2;
  const add = (id, lvl, scope, msg, fix) => { out.push({ id, lvl, scope, msg, fix: fix || null }); };
  if (!nameState.ok) add('name', 'err', 'save', nameState.msg);
  else if (doc.name.length < 3) add('name-short', 'err', 'save', 'The name is too short — use at least 3 characters (for example “' + doc.name + '-icon”).');
  if (!n) { add('empty', 'err', 'save', 'Draw at least one shape.'); return out; }

  const bad = doc.shapes.filter(degenerate).length;
  if (bad) add('degenerate', 'err', 'save', bad + ' shape' + (bad > 1 ? 's are' : ' is') + ' empty or too tiny to see.', 'tiny');

  let u = null, outside = false, unsafe = false;
  boxes.forEach((b, i) => {
    if (!b) return;
    u = u ? { l: Math.min(u.l, b.l), t: Math.min(u.t, b.t), r: Math.max(u.r, b.r), b: Math.max(u.b, b.b) } : { l: b.l, t: b.t, r: b.r, b: b.b };
    const p = doc.shapes[i].stroke === false ? 0 : pad;
    if (b.l - p < -0.01 || b.t - p < -0.01 || b.r + p > 24.01 || b.b + p > 24.01) outside = true;
    else if (b.l - p < 0.99 || b.t - p < 0.99 || b.r + p > 23.01 || b.b + p > 23.01) unsafe = true;
  });
  const allDirect = doc.shapes.every(direct);
  const fitFix = allDirect ? 'fit' : null;
  if (outside) add('outside', 'err', 'save', 'Parts of the icon are outside the 24 × 24 canvas.', fitFix);
  if (markup && markup.length > MAX_MARKUP) add('complex', 'err', 'save', 'The drawing is too complex (' + markup.length + ' characters, limit ' + MAX_MARKUP + '). Simplify the curves or remove details.');

  if (doc.stroke !== 2 || doc.cap !== 'round' || doc.join !== 'round') add('stroke', 'err', 'send', 'Library standard is stroke 2 px with round caps and joins (yours: ' + doc.stroke + ' px, ' + doc.cap + '/' + doc.join + ').', 'stroke');
  if (unsafe && !outside) add('safe', 'err', 'send', 'Keep 1 px of space around the edge (the safe area) so the icon never looks cramped.', fitFix);
  if (u) {
    const w = u.r - u.l, hh = u.b - u.t, cx = (u.l + u.r) / 2, cy = (u.t + u.b) / 2;
    if (Math.max(w, hh) < 10) add('small', 'err', 'send', 'The icon is too small (' + Math.round(Math.max(w, hh)) + ' px). Library icons fill about 16–20 px of the grid.', fitFix);
    if (Math.hypot(cx - 12, cy - 12) > 1.5) add('centre', 'err', 'send', 'The icon is off-centre. Centre it in the frame so it lines up with the others.', 'center');
  }
  const offGrid = doc.shapes.some((sh) => direct(sh) && nums(sh).some((v) => !onGrid(v)));
  if (offGrid) add('grid', 'err', 'send', 'Some points are not on the ½ px grid, which makes edges look blurry at small sizes.', 'grid');
  if (n > MAX_SHAPES) add('count', 'err', 'send', 'Too many shapes (' + n + '). Library icons use ' + MAX_SHAPES + ' or fewer — simplify or merge shapes.');
  const fills = doc.shapes.filter((s) => s.fill).length;
  if (fills > 3) add('fills', 'err', 'send', 'Too many solid fills (' + fills + '). Library icons are outline style with at most 3 small solid details.');
  if (doc.shapes.some((s) => s.sec || (s.op != null && s.op < 1))) add('plain', 'err', 'send', 'Opacity and secondary colours are not used in the library set — icons must be a single colour.', 'plain');
  if (!doc.category || doc.category === 'custom') add('category', 'err', 'send', 'Pick a real category (not “My icons”) so people can find the icon.');
  if (String(doc.tags || '').trim().split(/\s+/).filter(Boolean).length < 2) add('tags', 'err', 'send', 'Add at least 2 search tags (for example “rocket launch space”).', 'tags');
  return out;
}

/* ───────── uniqueness: rasterise and compare with every built-in icon ───────── */
const SIZE = 40; let cache = null;
function raster(markup) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement('canvas'); c.width = c.height = SIZE;
        const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, SIZE, SIZE);
        const d = x.getImageData(0, 0, SIZE, SIZE).data, m = new Uint8Array(SIZE * SIZE);
        for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] > 80 ? 1 : 0;
        resolve(m);
      } catch (e) { resolve(null); }
    };
    img.onerror = () => resolve(null);
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(SkyeeIcons.svg(null, { markup, size: SIZE, color: '#000' }));
  });
}
function iou(a, b) {
  let i = 0, u = 0;
  for (let k = 0; k < a.length; k++) { if (a[k] && b[k]) i++; if (a[k] || b[k]) u++; }
  return u ? i / u : 0;
}
function library() {
  if (cache) return cache;
  const list = SkyeeIcons.list().filter((i) => !i.custom);
  cache = Promise.all(list.map((i) => raster(SkyeeIcons.get(i.name)).then((m) => ({ name: i.name, mask: m }))));
  return cache;
}
/** resolves { name, score } for the closest built-in icon (score 0..1), or null */
export function similar(markup, ignoreName) {
  if (!markup) return Promise.resolve(null);
  return Promise.all([library(), raster(markup)]).then(([lib, mine]) => {
    let best = null;
    if (!mine) return null;
    lib.forEach((it) => {
      if (!it.mask || it.name === ignoreName) return;
      const s = iou(mine, it.mask);
      if (!best || s > best.score) best = { name: it.name, score: s };
    });
    return best;
  });
}

export const check = { analyze, similar, direct, degenerate, BLOCK, WARN, MAX_SHAPES };
export default check;
