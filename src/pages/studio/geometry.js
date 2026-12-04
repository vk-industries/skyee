/* Studio geometry: document model helpers, shape → SVG markup, SVG import, transforms and bounding boxes. */
import { esc } from '../../lib/utils.js';
import { direct } from '../../lib/studio-check.js';

export const NAME_OK = /^[a-z0-9][a-z0-9-]{0,39}$/;
export const SEC = 'var(--sky-icon-secondary,currentColor)';
let uid = 0;
export const nextId = () => ++uid;
export const r2 = (v) => Math.round(v * 100) / 100;
export const fresh = () => ({ name: '', category: 'custom', tags: '', stroke: 2, cap: 'round', join: 'round', frame: 'square', guides: [], pc: '', pb: '', shapes: [] });

/* ───────── shape → SVG markup ───────── */
export function polyD(p) {
  const pts = p.pts, n = pts.length; let d = '';
  if (!n) return '';
  if (!p.smooth || n < 3) {
    for (let i = 0; i < n; i++) d += (i ? 'L' : 'M') + r2(pts[i][0]) + ' ' + r2(pts[i][1]);
    return d + (p.closed ? 'Z' : '');
  }
  const P = (k) => (p.closed ? pts[(k + n) % n] : pts[Math.max(0, Math.min(n - 1, k))]);
  d = 'M' + r2(pts[0][0]) + ' ' + r2(pts[0][1]);
  const last = p.closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    d += 'C' + r2(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + r2(p1[1] + (p2[1] - p0[1]) / 6) + ' ' + r2(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + r2(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + r2(p2[0]) + ' ' + r2(p2[1]);
  }
  return d + (p.closed ? 'Z' : '');
}
export function shapeMarkup(sh) {
  const col = sh.sec ? SEC : 'currentColor';
  const a = (sh.fill ? ' fill="' + col + '"' : '') + (sh.stroke === false ? ' stroke="none"' : (sh.sec ? ' stroke="' + SEC + '"' : '')) +
    (sh.op != null && sh.op < 1 ? ' opacity="' + r2(sh.op) + '"' : '') + (sh.tf ? ' transform="' + esc(sh.tf) + '"' : '');
  switch (sh.t) {
    case 'rect': return '<rect x="' + r2(sh.x) + '" y="' + r2(sh.y) + '" width="' + r2(sh.w) + '" height="' + r2(sh.h) + '"' + (sh.rx ? ' rx="' + r2(sh.rx) + '"' : '') + a + '/>';
    case 'circle': return '<circle cx="' + r2(sh.cx) + '" cy="' + r2(sh.cy) + '" r="' + r2(sh.r) + '"' + a + '/>';
    case 'ellipse': return '<ellipse cx="' + r2(sh.cx) + '" cy="' + r2(sh.cy) + '" rx="' + r2(sh.rx) + '" ry="' + r2(sh.ry) + '"' + a + '/>';
    case 'line': return '<line x1="' + r2(sh.x1) + '" y1="' + r2(sh.y1) + '" x2="' + r2(sh.x2) + '" y2="' + r2(sh.y2) + '"' + a + '/>';
    case 'poly': return '<path d="' + polyD(sh) + '"' + a + '/>';
    default: return '<path d="' + esc(sh.d || '') + '"' + a + '/>';
  }
}
export function docMarkup(doc) {
  let out = ''; const done = {};
  doc.shapes.forEach((sh) => {
    if (sh.grp) {
      if (done[sh.grp]) return; done[sh.grp] = 1;
      out += '<g>' + doc.shapes.filter((x) => x.grp === sh.grp).map(shapeMarkup).join('') + '</g>';
    } else out += shapeMarkup(sh);
  });
  if (!out) return '';
  if (doc.stroke !== 2 || doc.cap !== 'round' || doc.join !== 'round') return '<g stroke-width="' + r2(doc.stroke) + '" stroke-linecap="' + doc.cap + '" stroke-linejoin="' + doc.join + '">' + out + '</g>';
  return out;
}
export function genPoly(cx, cy, r, n, star) {
  const pts = [], total = star ? n * 2 : n;
  for (let i = 0; i < total; i++) {
    const ang = -Math.PI / 2 + (i * 2 * Math.PI) / total, rad = star && i % 2 ? r * 0.45 : r;
    pts.push([r2(cx + Math.cos(ang) * rad), r2(cy + Math.sin(ang) * rad)]);
  }
  return { t: 'poly', pts, closed: true, smooth: false, fill: false, stroke: true };
}

/* ───────── SVG text → shapes (import) ───────── */
const num = (el, a, d) => { const v = parseFloat(el.getAttribute(a)); return isNaN(v) ? (d || 0) : v; };
export function importSvg(text, base0) {
  text = String(text || '').trim();
  if (!text) throw new Error('Nothing to import — paste SVG code first.');
  const full = /<svg[\s>]/i.test(text);
  const wrapped = full ? text : '<svg xmlns="http://www.w3.org/2000/svg">' + text + '</svg>';
  const parsed = new DOMParser().parseFromString(wrapped, 'image/svg+xml');
  if (parsed.getElementsByTagName('parsererror').length) throw new Error('That is not valid SVG.');
  const root = parsed.documentElement;
  const vb = (root.getAttribute('viewBox') || '').split(/[\s,]+/).map(parseFloat);
  let k = 1, ox = 0, oy = 0;
  if (full && vb.length === 4 && vb[2] > 0 && Math.abs(vb[2] - 24) > 0.01) { k = 24 / vb[2]; ox = -vb[0]; oy = -vb[1]; }
  const rootFill = full ? (root.getAttribute('fill') || 'black') : 'none';
  const rootStroke = full ? (root.getAttribute('stroke') || 'none') : 'currentColor';
  const out = fresh(); let gid = 0;
  if (full && root.getAttribute('stroke-width')) out.stroke = r2(parseFloat(root.getAttribute('stroke-width')) * k) || 2;
  if (full && root.getAttribute('stroke-linecap')) out.cap = root.getAttribute('stroke-linecap');
  if (full && root.getAttribute('stroke-linejoin')) out.join = root.getAttribute('stroke-linejoin');
  const baseTf = (k !== 1 || ox || oy) ? 'scale(' + r2(k) + ') translate(' + ox + ' ' + oy + ')' : '';

  function visit(node, inh) {
    for (let el = node.firstElementChild; el; el = el.nextElementSibling) {
      const tag = el.localName.toLowerCase();
      const fill = el.getAttribute('fill') || inh.fill, stroke = el.getAttribute('stroke') || inh.stroke;
      if (tag === 'g') {
        const before = out.shapes.length, tfg = el.getAttribute('transform');
        const styleWrap = !full && node === root && el.getAttribute('stroke-width');
        if (styleWrap) { out.stroke = parseFloat(el.getAttribute('stroke-width')) || 2; out.cap = el.getAttribute('stroke-linecap') || 'round'; out.join = el.getAttribute('stroke-linejoin') || 'round'; }
        visit(el, { fill, stroke });
        const added = out.shapes.length - before;
        for (let j = before; j < out.shapes.length; j++) if (tfg) out.shapes[j].tf = (tfg + ' ' + (out.shapes[j].tf || '')).trim();
        if (!styleWrap && !tfg && added > 1) { gid++; for (let m = before; m < out.shapes.length; m++) if (!out.shapes[m].grp) out.shapes[m].grp = gid; }
        continue;
      }
      const sec = /var\(/.test(fill) || /var\(/.test(stroke);
      const sh = { id: nextId(), fill: fill !== 'none' && fill !== 'transparent', stroke: stroke !== 'none' };
      if (sec) sh.sec = true;
      const op = parseFloat(el.getAttribute('opacity')); if (!isNaN(op) && op < 1) sh.op = op;
      const tf = ((baseTf ? baseTf + ' ' : '') + (el.getAttribute('transform') || '')).trim();
      if (tf) sh.tf = tf;
      if (tag === 'rect') Object.assign(sh, { t: 'rect', x: num(el, 'x'), y: num(el, 'y'), w: num(el, 'width'), h: num(el, 'height'), rx: num(el, 'rx') });
      else if (tag === 'circle') Object.assign(sh, { t: 'circle', cx: num(el, 'cx'), cy: num(el, 'cy'), r: num(el, 'r') });
      else if (tag === 'ellipse') Object.assign(sh, { t: 'ellipse', cx: num(el, 'cx'), cy: num(el, 'cy'), rx: num(el, 'rx'), ry: num(el, 'ry') });
      else if (tag === 'line') Object.assign(sh, { t: 'line', x1: num(el, 'x1'), y1: num(el, 'y1'), x2: num(el, 'x2'), y2: num(el, 'y2') });
      else if (tag === 'polyline' || tag === 'polygon') {
        const nums = (el.getAttribute('points') || '').trim().split(/[\s,]+/).map(parseFloat).filter((v) => !isNaN(v)), pts = [];
        for (let q = 0; q + 1 < nums.length; q += 2) pts.push([nums[q], nums[q + 1]]);
        Object.assign(sh, { t: 'poly', pts, closed: tag === 'polygon', smooth: false });
      } else if (tag === 'path') {
        const d = (el.getAttribute('d') || '').trim();
        if (!d) continue;
        if (/^[MLZ\d\s.,-]+$/.test(d) && (d.match(/M/g) || []).length === 1 && !sh.tf) {
          const n2 = d.replace(/[MLZ]/g, ' ').trim().split(/[\s,]+/).map(parseFloat), pp = [];
          for (let w = 0; w + 1 < n2.length; w += 2) pp.push([n2[w], n2[w + 1]]);
          Object.assign(sh, { t: 'poly', pts: pp, closed: /Z/.test(d), smooth: false });
        } else Object.assign(sh, { t: 'path', d });
      } else continue;
      out.shapes.push(sh);
    }
  }
  visit(root, { fill: rootFill, stroke: rootStroke });
  if (!out.shapes.length) throw new Error('No drawable shapes were found (supported: path, rect, circle, ellipse, line, polyline, polygon).');
  const b = base0 || {};
  out.name = b.name || ''; out.category = b.category || 'custom'; out.tags = b.tags || '';
  return out;
}

/* ───────── transforms ───────── */
export { direct };
export function translate(sh, dx, dy) {
  dx = r2(dx); dy = r2(dy);
  if (!dx && !dy) return;
  if (!direct(sh)) { sh.tf = ('translate(' + dx + ' ' + dy + ') ' + (sh.tf || '')).trim(); return; }
  if (sh.t === 'rect') { sh.x = r2(sh.x + dx); sh.y = r2(sh.y + dy); }
  else if (sh.t === 'circle' || sh.t === 'ellipse') { sh.cx = r2(sh.cx + dx); sh.cy = r2(sh.cy + dy); }
  else if (sh.t === 'line') { sh.x1 = r2(sh.x1 + dx); sh.x2 = r2(sh.x2 + dx); sh.y1 = r2(sh.y1 + dy); sh.y2 = r2(sh.y2 + dy); }
  else if (sh.t === 'poly') sh.pts.forEach((p) => { p[0] = r2(p[0] + dx); p[1] = r2(p[1] + dy); });
}
export function scaleShape(sh, k, cx, cy) {
  const X = (v) => r2(cx + (v - cx) * k), Y = (v) => r2(cy + (v - cy) * k);
  if (sh.t === 'rect') { sh.x = X(sh.x); sh.y = Y(sh.y); sh.w = r2(sh.w * k); sh.h = r2(sh.h * k); if (sh.rx) sh.rx = r2(sh.rx * k); }
  else if (sh.t === 'circle') { sh.cx = X(sh.cx); sh.cy = Y(sh.cy); sh.r = r2(sh.r * k); }
  else if (sh.t === 'ellipse') { sh.cx = X(sh.cx); sh.cy = Y(sh.cy); sh.rx = r2(sh.rx * k); sh.ry = r2(sh.ry * k); }
  else if (sh.t === 'line') { sh.x1 = X(sh.x1); sh.y1 = Y(sh.y1); sh.x2 = X(sh.x2); sh.y2 = Y(sh.y2); }
  else if (sh.t === 'poly') sh.pts.forEach((p) => { p[0] = X(p[0]); p[1] = Y(p[1]); });
}
export function snapShape(sh) {
  const g = (v) => Math.round(v * 2) / 2;
  if (sh.t === 'rect') { sh.x = g(sh.x); sh.y = g(sh.y); sh.w = Math.max(0.5, g(sh.w)); sh.h = Math.max(0.5, g(sh.h)); if (sh.rx) sh.rx = g(sh.rx); }
  else if (sh.t === 'circle') { sh.cx = g(sh.cx); sh.cy = g(sh.cy); sh.r = Math.max(0.5, g(sh.r)); }
  else if (sh.t === 'ellipse') { sh.cx = g(sh.cx); sh.cy = g(sh.cy); sh.rx = Math.max(0.5, g(sh.rx)); sh.ry = Math.max(0.5, g(sh.ry)); }
  else if (sh.t === 'line') { sh.x1 = g(sh.x1); sh.y1 = g(sh.y1); sh.x2 = g(sh.x2); sh.y2 = g(sh.y2); }
  else if (sh.t === 'poly') sh.pts.forEach((p) => { p[0] = g(p[0]); p[1] = g(p[1]); });
}
export function suggestTags(name, category) {
  const w = String(name || '').split('-').filter((x) => x.length > 1);
  if (category && category !== 'custom' && w.indexOf(category) < 0) w.push(category);
  return w.join(' ');
}

/* ───────── bounding boxes (measured in an off-screen <svg>, so they are always in sync with the model) ───────── */
let meas = null;
function measurer() {
  if (!meas || !meas.isConnected) {
    meas = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    meas.setAttribute('viewBox', '0 0 24 24'); meas.setAttribute('aria-hidden', 'true');
    meas.style.cssText = 'position:absolute;left:-9999px;top:0;width:24px;height:24px;visibility:hidden;pointer-events:none';
    document.body.appendChild(meas);
  }
  return meas;
}
export function disposeMeasurer() { if (meas) meas.remove(); meas = null; }
/** One box {l,t,r,b,w,h} (or null) per shape, in canvas units. Stroke width is not included. */
export function boxes(doc) {
  const m = measurer();
  m.innerHTML = doc.shapes.map((sh) => '<g>' + shapeMarkup(sh) + '</g>').join('');
  return Array.from(m.children).map((g) => {
    try { const b = g.getBBox(); return { l: b.x, t: b.y, r: b.x + b.width, b: b.y + b.height, w: b.width, h: b.height }; } catch (e) { return null; }
  });
}
/** Union of the boxes at idxs: {l,t,r,b,w,h,cx,cy} or null. */
export function unionOf(bs, idxs) {
  let u = null;
  idxs.forEach((i) => { const b = bs[i]; if (!b) return; u = u ? { l: Math.min(u.l, b.l), t: Math.min(u.t, b.t), r: Math.max(u.r, b.r), b: Math.max(u.b, b.b) } : { l: b.l, t: b.t, r: b.r, b: b.b }; });
  if (u) { u.w = u.r - u.l; u.h = u.b - u.t; u.cx = (u.l + u.r) / 2; u.cy = (u.t + u.b) / 2; }
  return u;
}

export function handleList(sh) {
  if (!direct(sh)) return [];
  if (sh.t === 'rect') return [['nw', sh.x, sh.y], ['ne', sh.x + sh.w, sh.y], ['se', sh.x + sh.w, sh.y + sh.h], ['sw', sh.x, sh.y + sh.h]];
  if (sh.t === 'circle') return [['r', sh.cx + sh.r, sh.cy]];
  if (sh.t === 'ellipse') return [['rx', sh.cx + sh.rx, sh.cy], ['ry', sh.cx, sh.cy + sh.ry]];
  if (sh.t === 'line') return [['p1', sh.x1, sh.y1], ['p2', sh.x2, sh.y2]];
  if (sh.t === 'poly') {
    const out = sh.pts.map((p, i) => ['p' + i, p[0], p[1]]), n = sh.pts.length, last = sh.closed ? n : n - 1;
    for (let i = 0; i < last; i++) { const a = sh.pts[i], b = sh.pts[(i + 1) % n]; out.push(['m' + i, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); }
    return out;
  }
  return [];
}

/* ───────── freehand + eraser helpers ───────── */
/* Ramer–Douglas–Peucker: keeps the drawn shape with far fewer points. */
export function simplify(pts, eps) {
  if (pts.length < 3) return pts.slice();
  const keep = new Array(pts.length).fill(false); keep[0] = keep[pts.length - 1] = true;
  const dist = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy; if (!l) return Math.hypot(p[0] - a[0], p[1] - a[1]); const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)); return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy)); };
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [s, e] = stack.pop(); let m = 0, mi = -1;
    for (let i = s + 1; i < e; i++) { const d = dist(pts[i], pts[s], pts[e]); if (d > m) { m = d; mi = i; } }
    if (mi >= 0 && m > eps) { keep[mi] = true; stack.push([s, mi], [mi, e]); }
  }
  return pts.filter((p, i) => keep[i]);
}
const segDist = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy; const t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)) : 0; return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy)); };
const outline = (pts, closed) => { const o = []; for (let i = 0; i < pts.length - (closed ? 0 : 1); i++) o.push([pts[i], pts[(i + 1) % pts.length]]); return o; };
/* Does a round eraser at p (radius r) touch this shape's outline (or inside, if it is filled)? */
export function touches(sh, p, r) {
  const q = [p[0], p[1]];
  if (sh.t === 'line') return segDist(q, [sh.x1, sh.y1], [sh.x2, sh.y2]) <= r;
  if (sh.t === 'circle') return Math.abs(Math.hypot(q[0] - sh.cx, q[1] - sh.cy) - sh.r) <= r || (sh.fill && Math.hypot(q[0] - sh.cx, q[1] - sh.cy) <= sh.r);
  if (sh.t === 'ellipse') { const k = Math.hypot((q[0] - sh.cx) / (sh.rx || 1e-6), (q[1] - sh.cy) / (sh.ry || 1e-6)); return Math.abs(k - 1) * Math.min(sh.rx, sh.ry) <= r || (sh.fill && k <= 1); }
  if (sh.t === 'rect') { const c = [[sh.x, sh.y], [sh.x + sh.w, sh.y], [sh.x + sh.w, sh.y + sh.h], [sh.x, sh.y + sh.h]]; return outline(c, true).some((s) => segDist(q, s[0], s[1]) <= r) || (sh.fill && q[0] >= sh.x && q[0] <= sh.x + sh.w && q[1] >= sh.y && q[1] <= sh.y + sh.h); }
  if (sh.t === 'poly') return outline(sh.pts, sh.closed).some((s) => segDist(q, s[0], s[1]) <= r);
  const b = boxesOf(sh); return !!b && q[0] >= b.l - r && q[0] <= b.r + r && q[1] >= b.t - r && q[1] <= b.b + r;   // path: bounding box
}
function boxesOf(sh) { const b = boxes({ shapes: [sh] }); return b && b[0]; }
/* Erases the part of a polyline under the eraser: splits it and returns the remaining pieces (as new polylines). */
export function erasePoly(sh, p, r) {
  const dense = []; const src = sh.closed ? sh.pts.concat([sh.pts[0]]) : sh.pts;
  for (let i = 0; i < src.length - 1; i++) { const a = src[i], b = src[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.25)); for (let k = 0; k < n; k++) dense.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
  dense.push(src[src.length - 1]);
  const runs = []; let cur = [];
  dense.forEach((pt) => { if (Math.hypot(pt[0] - p[0], pt[1] - p[1]) <= r) { if (cur.length) runs.push(cur); cur = []; } else cur.push(pt); });
  if (cur.length) runs.push(cur);
  const rr = runs.map((a) => simplify(a, 0.02).map((v) => [r2(v[0]), r2(v[1])])).filter((a) => a.length >= 2 && Math.hypot(a[0][0] - a[a.length - 1][0], a[0][1] - a[a.length - 1][1]) + a.length > 1);
  return rr.map((pts) => Object.assign({}, sh, { pts, closed: false, smooth: false }));
}
