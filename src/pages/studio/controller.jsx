/* Studio controller: the editable document, selection, history and every action.
 * The model is plain mutable JS (same shape as the original app); React renders from it. Every mutation ends with
 * refreshAll() / bump() so the UI re-renders. Pointer gestures keep their transient state in S.drag (no re-render
 * churn beyond one bump per move). */
import { SkyeeIcons } from '../../lib/skyee-icons.js';
import { toast } from '../../lib/toast.jsx';
import { openModal, confirmDialog } from '../../lib/modal.jsx';
import { custom } from '../../lib/custom.js';
import { store } from '../../lib/store.js';
import { copy, download } from '../../lib/files.js';
import { slug, clone, esc } from '../../lib/utils.js';
import { CFG } from '../../config.js';
import { analyze, similar, direct, degenerate, BLOCK } from '../../lib/studio-check.js';
import { fresh, r2, nextId, importSvg, docMarkup, shapeMarkup, genPoly, translate, scaleShape, snapShape, suggestTags, boxes, unionOf, disposeMeasurer, NAME_OK, simplify, touches, erasePoly } from './geometry.js';
import { AutoLayoutForm, Tour, GateBody, DeliverBody } from './dialogs.jsx';

export const STARTERS = [
  ['Rounded box', 'square', '<rect x="4" y="4" width="16" height="16" rx="3"/>'],
  ['Circle badge', 'circle', '<circle cx="12" cy="12" r="9"/>'],
  ['Page', 'portrait', '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>'],
  ['Wide card', 'landscape', '<rect x="2.5" y="6" width="19" height="12" rx="2.5"/>'],
  ['Pin', 'circle', '<path d="M12 21s7-5.6 7-11a7 7 0 0 0-14 0c0 5.4 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>'],
];
export const FIX_LABELS = { tiny: 'Remove tiny shapes', stroke: 'Use stroke 2 · round', plain: 'Make single colour', tags: 'Suggest tags', fit: 'Fit to safe area', center: 'Centre in frame', grid: 'Snap to ½ px grid' };
const FIX_ORDER = ['tiny', 'stroke', 'plain', 'tags', 'fit', 'center', 'grid'];
const TOOL_KEYS = { v: 'select', p: 'pen', l: 'line', r: 'rect', c: 'circle', e: 'ellipse', y: 'polygon', s: 'star', b: 'brush', x: 'eraser' };

export function createStudio(force) {
  const refs = { svg: null, name: null, code: null, mx: null, my: null, coords: null, refFile: null };
  let seenCoach = false; try { seenCoach = !!store.get('studio-coach'); } catch (e) { /* ignore */ }
  const S = {
    doc: fresh(), editing: null, sels: [], tool: 'select', snap: 0.5, showGuides: true, dirty: false,
    hist: [], hpos: -1, draft: null, drag: null, penTmp: null, marquee: null, smart: [],
    eraser: 1, rev: 0, simState: null, coach: !seenCoach, refImg: null, refOp: 0.4, sides: '5', codeErr: '', loadedHash: null,
  };
  let saveTimer = 0, simTimer = 0, alive = true;

  const bump = () => { if (alive) force(); };
  const bumpDraw = () => { S.penTmp = null; bump(); };

  /* ---- persistence of the draft ---- */
  const writeDraft = () => { clearTimeout(saveTimer); saveTimer = 0; store.set('studio-draft', { doc: S.doc, editing: S.editing }); };
  const saveDraft = () => { clearTimeout(saveTimer); saveTimer = setTimeout(writeDraft, 400); };
  const cancelDraft = () => { clearTimeout(saveTimer); saveTimer = 0; };

  /* ---- history ---- */
  const snapshot = () => JSON.stringify({ s: S.doc.shapes, st: S.doc.stroke, c: S.doc.cap, j: S.doc.join });
  function pushHist() { S.hist = S.hist.slice(0, S.hpos + 1); S.hist.push(snapshot()); if (S.hist.length > 100) S.hist.shift(); S.hpos = S.hist.length - 1; }
  function restore(str) { const o = JSON.parse(str); S.doc.shapes = o.s; S.doc.stroke = o.st; S.doc.cap = o.c; S.doc.join = o.j; S.sels = S.sels.filter((i) => i < S.doc.shapes.length); }
  function refreshAll() { S.penTmp = null; S.rev++; bump(); checkSim(); }
  function changed(commit) { if (commit !== false) pushHist(); S.dirty = true; saveDraft(); refreshAll(); }
  function lintOnly() { S.rev++; bump(); }

  /* ---- selection helpers ---- */
  const one = () => (S.sels.length === 1 ? S.sels[0] : -1);
  const isSel = (i) => S.sels.indexOf(i) >= 0;
  const allIdx = () => S.doc.shapes.map((x, i) => i);
  function expand(i) { const g = S.doc.shapes[i] && S.doc.shapes[i].grp; if (!g) return [i]; const o = []; S.doc.shapes.forEach((x, j) => { if (x.grp === g) o.push(j); }); return o; }
  function setSel(arr) { S.sels = arr.filter((v, i, a) => a.indexOf(v) === i).sort((a, b) => a - b); }
  const markup = () => docMarkup(S.doc);
  const svgFile = (size, color) => SkyeeIcons.svg(null, { markup: markup(), size: size || 24, color });
  function nameState() {
    const n = S.doc.name;
    if (!n) return { ok: false, msg: 'Give your icon a name (lowercase letters, numbers, dashes).' };
    if (!NAME_OK.test(n)) return { ok: false, msg: 'Use only a–z, 0–9 and dashes, up to 40 characters.' };
    if (SkyeeIcons.isBuiltin(n)) return { ok: false, msg: '“' + n + '” is a built-in icon. Choose another name.' };
    return { ok: true, msg: 'Will be usable as  sky-icon-' + n };
  }
  const problems = () => analyze(S.doc, boxes(S.doc), nameState(), markup());

  /* ---- loading (route query) ---- */
  function load(q, hash) {
    flushNothing();
    S.loadedHash = hash;
    Object.assign(S, { doc: fresh(), editing: null, sels: [], tool: 'select', snap: 0.5, showGuides: true, dirty: false, draft: null, drag: null, penTmp: null, marquee: null, smart: [], simState: null, refImg: null, codeErr: '' });
    try {
      let done = false;
      if (q.d) {
        const j = JSON.parse(decodeURIComponent(escape(atob(q.d.replace(/-/g, '+').replace(/_/g, '/')))));
        S.doc = importSvg(j.m, { name: j.n, category: j.c, tags: j.t }); if (j.s) S.doc.stroke = j.s;
        toast('Opened a shared icon. Save it to keep it.', 'info', { log: false }); done = true;
      }
      const from = q.from || q.edit;
      if (!done && from) {
        const c = custom.get(from);
        if (c && c.doc) { S.doc = Object.assign(fresh(), clone(c.doc)); S.doc.shapes.forEach((x) => { x.id = nextId(); }); S.doc.name = from; S.editing = from; done = true; }
        else {
          const m = SkyeeIcons.get(from);
          if (m) { S.doc = importSvg(m, { name: c ? from : from + '-remix', category: 'custom' }); if (c) S.editing = from; done = true; }
          else toast('There is no icon named “' + from + '”.', 'warning');
        }
      }
      if (!done && q.new) { S.doc.name = slug(q.name || ''); done = true; }
      if (!done) {
        const d = store.get('studio-draft');
        if (d && d.doc && d.doc.shapes) { S.doc = Object.assign(fresh(), d.doc); S.doc.shapes.forEach((x) => { x.id = nextId(); }); S.editing = d.editing || null; S.dirty = true; }
      }
    } catch (e) { toast((e && e.message) || 'Could not open that icon.', 'error', { title: 'Open failed' }); S.doc = fresh(); }
    S.hist = []; S.hpos = -1; pushHist();
    refreshAll();
  }
  function flushNothing() { if (saveTimer) writeDraft(); }

  /* ---- coordinates ---- */
  function pt(e) { const p = refs.svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(refs.svg.getScreenCTM().inverse()); return { x: q.x, y: q.y }; }
  const sn = (v) => (S.snap ? Math.round(v / S.snap) * S.snap : v);
  const clampv = (v) => Math.max(-2, Math.min(26, v));

  /* ---- pointer interaction ---- */
  function finishDraft() {
    if (!S.draft) return;
    if (S.draft.t !== 'poly' || S.draft.pts.length >= 2) { S.draft.id = nextId(); S.doc.shapes.push(S.draft); setSel([S.doc.shapes.length - 1]); S.draft = null; changed(); return; }
    S.draft = null; bumpDraw();
  }
  function smartSnap(dx, dy) {
    const drag = S.drag, bb = drag.bb, X = [0, 12, 24], Y = [0, 12, 24], lines = [];
    S.doc.guides.forEach((g) => { (g.a === 'x' ? X : Y).push(g.v); });
    drag.others.forEach((o) => { X.push(o.l, o.cx, o.r); Y.push(o.t, o.cy, o.b); });
    const best = (edges, cands) => { let bd = 0.22, bv = null, bc = null; edges.forEach((e) => { cands.forEach((c) => { const d = Math.abs(e - c); if (d < bd) { bd = d; bv = c - e; bc = c; } }); }); return bv == null ? null : { d: bv, at: bc }; };
    const bx = best([bb.l + dx, bb.cx + dx, bb.r + dx], X), by = best([bb.t + dy, bb.cy + dy, bb.b + dy], Y);
    if (bx) { dx += bx.d; lines.push(['x', bx.at]); } if (by) { dy += by.d; lines.push(['y', by.at]); }
    return { dx, dy, lines };
  }
  function onDown(e) {
    if (e.button > 0) return;
    const p = pt(e), sx = sn(clampv(p.x)), sy = sn(clampv(p.y));
    refs.svg.focus({ preventScroll: true });
    const tool = S.tool;
    if (tool === 'select') {
      const hEl = e.target.closest && e.target.closest('[data-h]'), i1 = one();
      if (hEl && i1 >= 0) {
        let hid = hEl.getAttribute('data-h'); const sh = S.doc.shapes[i1], before = snapshot();
        if (/^m\d+$/.test(hid)) { const idx = +hid.slice(1), a = sh.pts[idx], b = sh.pts[(idx + 1) % sh.pts.length]; sh.pts.splice(idx + 1, 0, [sn((a[0] + b[0]) / 2), sn((a[1] + b[1]) / 2)]); hid = 'p' + (idx + 1); }
        S.drag = { kind: 'handle', h: hid, start: before, moved: true };
      } else {
        const g = e.target.closest && e.target.closest('.shp');
        if (g) {
          const i = +g.getAttribute('data-i');
          if (e.shiftKey) { const ex = expand(i), has = isSel(i); setSel(has ? S.sels.filter((v) => ex.indexOf(v) < 0) : S.sels.concat(ex)); }
          else if (!isSel(i)) setSel(expand(i));
          if (S.sels.length) {
            const bs = boxes(S.doc), others = [];
            S.doc.shapes.forEach((x, j) => { if (!isSel(j)) { const b = bs[j]; if (b) others.push({ l: b.l, t: b.t, r: b.r, b: b.b, cx: (b.l + b.r) / 2, cy: (b.t + b.b) / 2 }); } });
            S.drag = { kind: 'move', x: p.x, y: p.y, start: snapshot(), moved: false, ox: 0, oy: 0, idx: S.sels.slice(), bb: unionOf(bs, S.sels), others };
          }
        } else { if (!e.shiftKey) S.sels = []; S.drag = { kind: 'marquee', x: p.x, y: p.y, add: e.shiftKey, base: S.sels.slice() }; }
      }
      if (S.drag) { try { refs.svg.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } }
      bumpDraw(); return;
    }
    try { refs.svg.setPointerCapture(e.pointerId); } catch (x2) { /* ignore */ }
    if (tool === 'brush') { S.drag = { kind: 'brush', pts: [[r2(clampv(p.x)), r2(clampv(p.y))]] }; S.draft = { t: 'poly', pts: [[r2(clampv(p.x)), r2(clampv(p.y))]], closed: false, smooth: false, fill: false, stroke: true }; bumpDraw(); return; }
    if (tool === 'eraser') { S.drag = { kind: 'erase', start: snapshot(), moved: false }; eraseAt(p); return; }
    if (tool === 'pen') {
      if (!S.draft) S.draft = { t: 'poly', pts: [[sx, sy]], closed: false, smooth: false, fill: false, stroke: true };
      else {
        const f = S.draft.pts[0];
        if (S.draft.pts.length >= 3 && Math.hypot(f[0] - sx, f[1] - sy) < 0.7) { S.draft.closed = true; finishDraft(); return; }
        S.draft.pts.push([sx, sy]);
      }
      bumpDraw(); return;
    }
    S.drag = { kind: 'draw', x: sx, y: sy };
    S.draft = tool === 'rect' ? { t: 'rect', x: sx, y: sy, w: 0, h: 0, rx: 0 } : tool === 'circle' ? { t: 'circle', cx: sx, cy: sy, r: 0 } : tool === 'ellipse' ? { t: 'ellipse', cx: sx, cy: sy, rx: 0, ry: 0 } : (tool === 'polygon' || tool === 'star') ? genPoly(sx, sy, 0.01, 3, false) : { t: 'line', x1: sx, y1: sy, x2: sx, y2: sy };
    S.draft.fill = false; S.draft.stroke = true;
  }
  function onMove(e) {
    if (!refs.svg) return;
    const p = pt(e), sx = sn(clampv(p.x)), sy = sn(clampv(p.y));
    if (refs.mx) { refs.mx.style.display = 'block'; refs.mx.style.left = (p.x / 24 * 100) + '%'; }
    if (refs.my) { refs.my.style.display = 'block'; refs.my.style.top = (p.y / 24 * 100) + '%'; }
    if (refs.coords) refs.coords.textContent = 'x ' + r2(sx) + '  y ' + r2(sy);
    const drag = S.drag;
    if (S.tool === 'pen' && S.draft && !drag) { const tmp = clone(S.draft); tmp.pts.push([sx, sy]); S.penTmp = tmp; bump(); return; }
    if (S.tool === 'eraser') { S.eraserPos = { x: p.x, y: p.y }; if (!drag) { bump(); return; } }
    if (!drag) return;
    if (drag.kind === 'brush' && S.draft) {
      const q = [r2(clampv(p.x)), r2(clampv(p.y))], l = drag.pts[drag.pts.length - 1];
      if (Math.hypot(q[0] - l[0], q[1] - l[1]) >= 0.12) { drag.pts.push(q); S.draft.pts = drag.pts.slice(); bump(); }
    } else if (drag.kind === 'erase') eraseAt(p);
    else if (drag.kind === 'draw' && S.draft) {
      let draft = S.draft;
      if (draft.t === 'rect') { draft.x = Math.min(drag.x, sx); draft.y = Math.min(drag.y, sy); draft.w = Math.abs(sx - drag.x); draft.h = Math.abs(sy - drag.y); }
      else if (draft.t === 'circle') draft.r = Math.hypot(sx - drag.x, sy - drag.y);
      else if (draft.t === 'ellipse') { draft.rx = Math.abs(sx - drag.x); draft.ry = Math.abs(sy - drag.y); }
      else if (draft.t === 'poly') draft = S.draft = Object.assign(genPoly(drag.x, drag.y, Math.hypot(sx - drag.x, sy - drag.y), Math.max(3, Math.min(12, +S.sides || 5)), S.tool === 'star'), { fill: false, stroke: true });
      else { draft.x2 = sx; draft.y2 = sy; }
      bump();
    } else if (drag.kind === 'move') {
      let dx = sn(p.x - drag.x), dy = sn(p.y - drag.y);
      if (!e.altKey && drag.bb) { const sm = smartSnap(dx, dy); dx = sm.dx; dy = sm.dy; S.smart = sm.lines; }
      if (dx !== drag.ox || dy !== drag.oy) { restore(drag.start); drag.idx.forEach((i) => { if (S.doc.shapes[i]) translate(S.doc.shapes[i], dx, dy); }); drag.ox = dx; drag.oy = dy; drag.moved = true; }
      bump();
    } else if (drag.kind === 'handle' && S.doc.shapes[one()]) {
      const sh = S.doc.shapes[one()], id = drag.h;
      if (sh.t === 'rect') {
        const x2 = sh.x + sh.w, y2 = sh.y + sh.h; let nx = sh.x, ny = sh.y, mx = x2, my = y2;
        if (id === 'nw') { nx = sx; ny = sy; } else if (id === 'ne') { mx = sx; ny = sy; } else if (id === 'se') { mx = sx; my = sy; } else { nx = sx; my = sy; }
        sh.x = Math.min(nx, mx); sh.y = Math.min(ny, my); sh.w = Math.abs(mx - nx); sh.h = Math.abs(my - ny);
      } else if (sh.t === 'circle') sh.r = Math.max(0, Math.hypot(sx - sh.cx, sy - sh.cy));
      else if (sh.t === 'ellipse') { if (id === 'rx') sh.rx = Math.abs(sx - sh.cx); else sh.ry = Math.abs(sy - sh.cy); }
      else if (sh.t === 'line') { if (id === 'p1') { sh.x1 = sx; sh.y1 = sy; } else { sh.x2 = sx; sh.y2 = sy; } }
      else if (sh.t === 'poly') { const pi = +id.slice(1); if (sh.pts[pi]) { sh.pts[pi][0] = sx; sh.pts[pi][1] = sy; } }
      drag.moved = true; bump();
    } else if (drag.kind === 'marquee') {
      const l = Math.min(drag.x, p.x), t = Math.min(drag.y, p.y), w = Math.abs(p.x - drag.x), hh = Math.abs(p.y - drag.y);
      S.marquee = { l, t, w, h: hh }; drag.rect = [l, t, l + w, t + hh]; bump();
    }
  }
  function onUp() {
    const d = S.drag; if (!d) return;
    S.drag = null; S.smart = [];
    if (d.kind === 'brush') {
      const pts = simplify(d.pts, 0.1).map((v) => [r2(v[0]), r2(v[1])]);
      if (pts.length >= 2) { S.draft = { t: 'poly', pts, closed: false, smooth: pts.length > 3, fill: false, stroke: true }; finishDraft(); } else { S.draft = null; bumpDraw(); }
      return;
    }
    if (d.kind === 'erase') { if (d.moved) { S.sels = []; S.dirty = true; saveDraft(); pushHist(); refreshAll(); } else bumpDraw(); return; }
    if (d.kind === 'draw' && S.draft) {
      const draft = S.draft;
      const size = draft.t === 'rect' ? Math.min(draft.w, draft.h) + Math.max(draft.w, draft.h) : draft.t === 'circle' ? draft.r : draft.t === 'ellipse' ? draft.rx + draft.ry : draft.t === 'poly' ? Math.hypot(draft.pts[0][0] - draft.pts[1][0], draft.pts[0][1] - draft.pts[1][1]) * 2 : Math.hypot(draft.x2 - draft.x1, draft.y2 - draft.y1);
      if (size >= 0.5) finishDraft(); else { S.draft = null; bumpDraw(); }
    } else if (d.kind === 'marquee') {
      S.marquee = null;
      if (d.rect) { const bs = boxes(S.doc); let hit = []; S.doc.shapes.forEach((x, i) => { const b = bs[i]; if (b && b.r >= d.rect[0] && b.l <= d.rect[2] && b.b >= d.rect[1] && b.t <= d.rect[3]) hit = hit.concat(expand(i)); }); setSel(d.base.concat(hit)); }
      bumpDraw();
    } else if (d.moved) { if (snapshot() !== d.start) { S.dirty = true; saveDraft(); pushHist(); } refreshAll(); }
    else bumpDraw();
  }
  function onDblClick() {
    if (S.draft && S.tool === 'pen') {
      if (S.draft.pts.length > 1) { const a = S.draft.pts[S.draft.pts.length - 1], b = S.draft.pts[S.draft.pts.length - 2]; if (a[0] === b[0] && a[1] === b[1]) S.draft.pts.pop(); }
      finishDraft();
    }
  }
  /* Eraser: polylines are cut where the eraser passes; other shapes are removed when touched. */
  function eraseAt(p) {
    const d = S.drag; if (!d) return;
    const c = [p.x, p.y], r = S.eraser, out = []; let hit = false;
    S.doc.shapes.forEach((sh) => {
      if (!touches(sh, c, r)) { out.push(sh); return; }
      hit = true;
      if (sh.t === 'poly') erasePoly(sh, c, r).forEach((n) => { n.id = nextId(); out.push(n); });
    });
    if (hit) { S.doc.shapes = out; S.sels = []; d.moved = true; S.rev++; }
    bump();
  }
  function setEraser(v) { S.eraser = Math.max(0.3, Math.min(6, +v || 1)); bump(); }
  function onLeave() { if (S.eraserPos) { S.eraserPos = null; bump(); } if (refs.mx) refs.mx.style.display = 'none'; if (refs.my) refs.my.style.display = 'none'; }

  /* ---- actions ---- */
  function setTool(t) { if (S.draft && t !== 'pen' && t !== 'brush') finishDraft(); S.tool = t; S.draft = null; bumpDraw(); }
  function need(n, msg) { if (S.sels.length < n) { toast(msg, 'warning', { log: false }); return true; } return false; }
  function del() { if (!S.sels.length) return; const set = S.sels.slice(); S.doc.shapes = S.doc.shapes.filter((x, i) => set.indexOf(i) < 0); S.sels = []; changed(); }
  const nextGroup = () => Math.max(0, ...S.doc.shapes.map((x) => x.grp || 0)) + 1;
  function dup() {
    if (!S.sels.length) return;
    let ng = nextGroup(); const map = {}, added = [];
    S.sels.forEach((i) => { const c = clone(S.doc.shapes[i]); c.id = nextId(); if (c.grp) { map[c.grp] = map[c.grp] || ng++; c.grp = map[c.grp]; } translate(c, 1, 1); S.doc.shapes.push(c); added.push(S.doc.shapes.length - 1); });
    setSel(added); changed();
  }
  function reorder(dir) {
    const i = one(); if (i < 0) { toast('Select a single shape to change its order.', 'warning', { log: false }); return; }
    const j = i + dir; if (j < 0 || j >= S.doc.shapes.length) return;
    const t = S.doc.shapes[i]; S.doc.shapes[i] = S.doc.shapes[j]; S.doc.shapes[j] = t; S.sels = [j]; changed();
  }
  function undo() { if (S.hpos > 0) { S.hpos--; restore(S.hist[S.hpos]); S.dirty = true; saveDraft(); refreshAll(); } }
  function redo() { if (S.hpos < S.hist.length - 1) { S.hpos++; restore(S.hist[S.hpos]); S.dirty = true; saveDraft(); refreshAll(); } }
  function nudge(dx, dy) { if (!S.sels.length) return; const st = S.snap || 0.5; S.sels.forEach((i) => { translate(S.doc.shapes[i], dx * st, dy * st); }); changed(); }
  function selectAll() { setTool('select'); setSel(allIdx()); bumpDraw(); }
  function group() {
    if (need(2, 'Select two or more shapes to group them.')) return;
    const ng = nextGroup(); S.sels.forEach((i) => { S.doc.shapes[i].grp = ng; }); changed();
    toast('Grouped ' + S.sels.length + ' shapes. They move and align together.', 'success', { log: false });
  }
  function ungroup() {
    if (need(1, 'Select a group first.')) return;
    let any = false; S.sels.forEach((i) => { if (S.doc.shapes[i].grp) { delete S.doc.shapes[i].grp; any = true; } });
    if (!any) { toast('The selection is not grouped.', 'info', { log: false }); return; }
    changed();
  }
  function units(idxs) { const m = {}, out = []; idxs.forEach((i) => { const g = S.doc.shapes[i].grp; if (g) { if (!m[g]) { m[g] = []; out.push(m[g]); } m[g].push(i); } else out.push([i]); }); return out; }
  function align(mode) {
    if (need(1, 'Select shapes to align.')) return;
    const bs = boxes(S.doc), ref = S.sels.length > 1 ? unionOf(bs, S.sels) : { l: 0, t: 0, r: 24, b: 24 }; if (!ref) return;
    units(S.sels).forEach((u) => {
      const b = unionOf(bs, u); if (!b) return; let dx = 0, dy = 0;
      if (mode === 'left') dx = ref.l - b.l; else if (mode === 'center') dx = (ref.l + ref.r) / 2 - (b.l + b.r) / 2; else if (mode === 'right') dx = ref.r - b.r;
      else if (mode === 'top') dy = ref.t - b.t; else if (mode === 'middle') dy = (ref.t + ref.b) / 2 - (b.t + b.b) / 2; else dy = ref.b - b.b;
      u.forEach((i) => { translate(S.doc.shapes[i], dx, dy); });
    });
    changed();
  }
  function distribute(axis) {
    const bs = boxes(S.doc), us = units(S.sels).map((u) => ({ u, b: unionOf(bs, u) })).filter((x) => x.b);
    if (us.length < 3) { toast('Select three or more shapes to distribute them.', 'warning', { log: false }); return; }
    const X = axis === 'h'; us.sort((a, b) => (X ? a.b.l - b.b.l : a.b.t - b.b.t));
    const first = us[0].b, last = us[us.length - 1].b, span = X ? last.r - first.l : last.b - first.t, sum = us.reduce((t, x) => t + (X ? x.b.w : x.b.h), 0), gap = (span - sum) / (us.length - 1);
    let cur = X ? first.l : first.t;
    us.forEach((x) => { const d = cur - (X ? x.b.l : x.b.t); x.u.forEach((i) => { translate(S.doc.shapes[i], X ? d : 0, X ? 0 : d); }); cur += (X ? x.b.w : x.b.h) + gap; });
    changed();
  }
  function centerInFrame() {
    const idx = S.sels.length ? S.sels.slice() : allIdx(); if (!idx.length) return;
    const u = unionOf(boxes(S.doc), idx); if (!u) return;
    idx.forEach((i) => { translate(S.doc.shapes[i], 12 - u.cx, 12 - u.cy); }); changed();
  }
  function autoLayoutDialog() {
    const idx = S.sels.length > 1 ? S.sels.slice() : allIdx(), many = S.sels.length > 1 ? S.sels.length : 0;
    if (idx.length < 2) { toast('Draw at least two shapes to use auto layout.', 'warning', { log: false }); return; }
    const o = { dir: 'row', gap: '2', align: 'center', ctr: true };
    const m = openModal({
      title: 'Auto layout', size: 'sm', content: <AutoLayoutForm o={o} count={many} />,
      actions: [{ label: 'Cancel' }, {
        label: 'Apply layout', primary: true, close: false, onClick: () => {
          const row = o.dir === 'row', g = Math.max(0, parseFloat(o.gap) || 0), bs = boxes(S.doc);
          const us = units(idx).map((u) => ({ u, b: unionOf(bs, u) })).filter((x) => x.b);
          us.sort((a, b) => (row ? a.b.l - b.b.l : a.b.t - b.b.t));
          const all = unionOf(bs, idx); if (!all) { m.close(); return; }
          let cur = row ? all.l : all.t;
          us.forEach((x) => {
            const dm = row ? cur - x.b.l : cur - x.b.t; let cross = 0;
            if (row) cross = o.align === 'start' ? all.t - x.b.t : o.align === 'end' ? all.b - x.b.b : all.cy - (x.b.t + x.b.b) / 2;
            else cross = o.align === 'start' ? all.l - x.b.l : o.align === 'end' ? all.r - x.b.r : all.cx - (x.b.l + x.b.r) / 2;
            x.u.forEach((i) => { translate(S.doc.shapes[i], row ? dm : cross, row ? cross : dm); });
            cur += (row ? x.b.w : x.b.h) + g;
          });
          changed();
          if (o.ctr) { const uu = unionOf(boxes(S.doc), idx); if (uu) { idx.forEach((i) => { translate(S.doc.shapes[i], 12 - uu.cx, 12 - uu.cy); }); changed(); } }
          m.close(); toast('Auto layout applied (' + (row ? 'row' : 'column') + ', gap ' + g + ').', 'success', { log: false });
        },
      }],
    });
  }
  function clearAll() {
    if (!S.doc.shapes.length) return;
    confirmDialog('Remove every shape from the canvas? You can still undo this.', { title: 'Clear canvas', ok: 'Clear', danger: true }).then((y) => { if (y) { S.doc.shapes = []; S.sels = []; changed(); } });
  }
  function newIcon() {
    const go = () => {
      cancelDraft(); S.doc = fresh(); S.editing = null; S.sels = []; S.hist = []; S.hpos = -1; pushHist(); S.dirty = false; store.remove('studio-draft');
      refreshAll(); toast('Started a blank icon.', 'info', { log: false });
    };
    if (S.doc.shapes.length && S.dirty) confirmDialog('Discard the current drawing and start a new icon?', { title: 'New icon', ok: 'Discard', danger: true }).then((y) => { if (y) go(); }); else go();
  }
  function applyCode() {
    try {
      const n = importSvg(refs.code ? refs.code.value : '', S.doc); n.guides = S.doc.guides; n.frame = S.doc.frame; S.doc = n; S.sels = []; S.codeErr = '';
      changed(); toast('Code applied — ' + S.doc.shapes.length + ' shape' + (S.doc.shapes.length === 1 ? '' : 's') + '.', 'success', { log: false });
    } catch (e) { S.codeErr = e.message; bump(); toast(e.message, 'error', { title: 'Could not apply code' }); }
  }
  function importFile() {
    const input = document.createElement('input'); input.type = 'file'; input.accept = '.svg,image/svg+xml';
    input.addEventListener('change', () => {
      const f = input.files[0]; if (!f) return;
      if (f.size > 1024 * 512) { toast('That file is larger than 512 KB — icons should be small.', 'error', { title: 'Import failed' }); return; }
      const fr = new FileReader();
      fr.onerror = () => { toast('Could not read that file.', 'error', { title: 'Import failed' }); };
      fr.onload = () => {
        try {
          const n = importSvg(String(fr.result), S.doc); n.name = S.doc.name || slug(f.name.replace(/\.svg$/i, '')); n.guides = S.doc.guides; S.doc = n; S.sels = [];
          changed(); toast('Imported ' + f.name + '. Colours were replaced with currentColor.', 'success', { title: 'SVG imported' });
        } catch (e) { toast(e.message, 'error', { title: 'Import failed' }); }
      };
      fr.readAsText(f);
    });
    input.click();
  }

  /* ---- guidance: tour, starters, tracing ---- */
  function tour() { openModal({ title: 'How to draw a Skyee icon', content: (api) => <Tour api={api} /> }); store.set('studio-coach', 1); S.coach = false; bump(); }
  function dismissCoach() { store.set('studio-coach', 1); S.coach = false; bump(); }
  function loadStarter(st) {
    const go = () => {
      const d = importSvg(st[2], { name: S.doc.name, category: S.doc.category, tags: S.doc.tags });
      S.doc.shapes = d.shapes; S.doc.frame = st[1]; S.sels = []; changed();
      toast('Starter “' + st[0] + '” loaded — reshape it, add details, make it yours.', 'info', { log: false });
    };
    if (!S.doc.shapes.length) go(); else confirmDialog('Replace your current drawing with this starter?', { title: 'Load starter', ok: 'Replace', danger: true }).then((y) => { if (y) go(); });
  }
  function loadReference(file) {
    if (!file) return;
    if (!/^image\//.test(file.type)) { toast('Choose a PNG, JPG, SVG or WebP image.', 'error', { title: 'Not an image' }); return; }
    if (file.size > 4 * 1024 * 1024) { toast('Use an image under 4 MB.', 'error', { title: 'Image too large' }); return; }
    const fr = new FileReader();
    fr.onload = () => { S.refImg = String(fr.result); bump(); toast('Reference placed under the grid. Trace it with the pen — it is never exported.', 'success', { log: false }); };
    fr.onerror = () => { toast('Could not read that image.', 'error'); };
    fr.readAsDataURL(file);
  }
  function clearReference() { S.refImg = null; if (refs.refFile) refs.refFile.value = ''; bump(); }

  /* ---- quality gate: one-click fixes, similarity ---- */
  const FIXES = {
    tiny() { S.doc.shapes = S.doc.shapes.filter((x) => !degenerate(x)); S.sels = []; },
    stroke() { S.doc.stroke = 2; S.doc.cap = 'round'; S.doc.join = 'round'; },
    plain() { S.doc.shapes.forEach((x) => { x.sec = false; delete x.op; }); },
    tags() { let t = suggestTags(S.doc.name, S.doc.category); if (t.split(' ').length < 2) t += (t ? ' ' : '') + 'icon symbol'; S.doc.tags = t; },
    fit() {
      let u = unionOf(boxes(S.doc), allIdx()); if (!u) return;
      const tgt = Math.min(20, 22 - S.doc.stroke), m = Math.max(u.w, u.h), k = m > tgt ? tgt / m : m < 12 && m > 0 ? 16 / m : 1;
      if (k !== 1) S.doc.shapes.forEach((x) => { scaleShape(x, k, u.cx, u.cy); });
      u = unionOf(boxes(S.doc), allIdx()); if (u) S.doc.shapes.forEach((x) => { translate(x, 12 - u.cx, 12 - u.cy); });
    },
    center() { const u = unionOf(boxes(S.doc), allIdx()); if (u) S.doc.shapes.forEach((x) => { translate(x, 12 - u.cx, 12 - u.cy); }); },
    grid() { S.doc.shapes.forEach((x) => { if (direct(x)) snapShape(x); }); },
  };
  function applyFixes(ids) {
    let n = 0;
    FIX_ORDER.forEach((id) => { if (ids.indexOf(id) >= 0) { FIXES[id](); n++; } });
    if (n) changed();
    return n;
  }
  const fixIds = (list) => { const ids = []; list.forEach((p) => { if (p.fix && ids.indexOf(p.fix) < 0) ids.push(p.fix); }); return ids; };
  function gate(kind) {
    return similar(markup(), S.editing || S.doc.name).then((sim) => {
      S.simState = sim;
      const list = problems().filter((p) => p.lvl === 'err' && (kind === 'send' || p.scope === 'save'));
      if (kind === 'send' && sim && sim.score >= BLOCK) list.push({ id: 'similar', lvl: 'err', scope: 'send', msg: 'Too similar to the built-in icon “' + sim.name + '” (' + Math.round(sim.score * 100) + '% match). Draw a new idea so every icon stays unique.', fix: null });
      if (!list.length) return true;
      const ids = fixIds(list);
      openModal({
        title: kind === 'send' ? 'Not ready to send yet' : 'Fix these before saving',
        content: <GateBody kind={kind} list={list} canFix={ids.length > 0} />,
        actions: [{ label: 'Close' }].concat(ids.length ? [{ label: 'Fix all', primary: true, onClick: () => {
          const n = applyFixes(ids);
          toast(n + ' fix' + (n === 1 ? '' : 'es') + ' applied. Press ' + (kind === 'send' ? 'Send' : 'Save') + ' again.', 'success', { title: 'Icon updated' });
        } }] : []),
      });
      return false;
    });
  }
  function checkSim() {
    clearTimeout(simTimer);
    simTimer = setTimeout(() => {
      const m = markup();
      if (!m) { S.simState = null; bump(); return; }
      similar(m, S.editing || S.doc.name).then((r) => { if (alive && m === markup()) { S.simState = r; bump(); } });
    }, 500);
  }

  /* ---- save / share / send ---- */
  function save() {
    S.doc.name = slug(S.doc.name); bump();
    const ns = nameState();
    if (!S.doc.shapes.length) { toast('Draw at least one shape first.', 'error', { title: 'Nothing to save' }); return; }
    if (!ns.ok) { toast(ns.msg, 'error', { title: 'Check the name' }); if (refs.name) refs.name.focus(); return; }
    const commit = () => {
      try {
        const d = clone(S.doc); d.shapes.forEach((x) => { delete x.id; });
        custom.save(S.doc.name, { markup: markup(), category: S.doc.category, tags: S.doc.tags, doc: d });
        S.editing = S.doc.name; S.dirty = false; cancelDraft(); store.remove('studio-draft');
        toast('“' + S.doc.name + '” saved to My icons — use it as sky-icon-' + S.doc.name + '.', 'success', { title: 'Saved', action: { label: 'View', onClick: () => { location.hash = '#/icons/' + S.doc.name; } } });
        refreshAll();
      } catch (e) { toast(e.message, 'error', { title: 'Could not save' }); }
    };
    const proceed = () => {
      if (custom.get(S.doc.name) && S.editing !== S.doc.name) confirmDialog('An icon named “' + S.doc.name + '” already exists in My icons. Replace it?', { title: 'Replace icon', ok: 'Replace', danger: true }).then((y) => { if (y) commit(); });
      else commit();
    };
    gate('save').then((ok) => { if (ok) proceed(); });
  }
  function shareLink() {
    if (!S.doc.shapes.length) { toast('Draw something before sharing.', 'warning'); return; }
    const payload = JSON.stringify({ n: S.doc.name, c: S.doc.category, t: S.doc.tags, s: S.doc.stroke, m: markup() });
    const b64 = btoa(unescape(encodeURIComponent(payload))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    copy(location.href.replace(/[#?].*$/, '') + '#/studio?d=' + b64, 'Share link');
  }
  const submissionSvg = () => svgFile(24).replace('<svg ', '<svg data-sky-name="' + esc(S.doc.name) + '" data-sky-category="' + esc(S.doc.category) + '" data-sky-tags="' + esc(S.doc.tags) + '" ') + '\n';
  function submit() {
    S.doc.name = slug(S.doc.name); bump();
    const ns = nameState();
    if (!S.doc.shapes.length) { toast('Draw at least one shape first.', 'error', { title: 'Nothing to send' }); return; }
    if (!ns.ok) { toast(ns.msg, 'error', { title: 'Check the name' }); if (refs.name) refs.name.focus(); return; }
    gate('send').then((ok) => { if (ok) deliver(); });
  }
  function deliver() {
    const doc = S.doc, svg = submissionSvg(), email = CFG.email;
    const text = 'Hello Skyee team,\n\nI would like to suggest a new icon.\n\nName: ' + doc.name + '\nCategory: ' + doc.category + '\nTags: ' + (doc.tags || '-') + '\n\nSVG code:\n' + svg + '\nThe .svg file is attached to this email.\n';
    download(doc.name + '.svg', svg, 'image/svg+xml');
    openModal({
      title: 'Send your icon', content: <DeliverBody name={doc.name} email={email} text={text} />,
      actions: [{ label: 'Close' }, email
        ? { label: 'Open email app', primary: true, onClick: () => { location.href = 'mailto:' + email + '?subject=' + encodeURIComponent('New icon: ' + doc.name) + '&body=' + encodeURIComponent(text.slice(0, 1700)); } }
        : { label: 'Copy email text', primary: true, close: false, onClick: () => { copy(text, 'Email text'); } }],
    });
  }

  /* ---- small setters used by the panels ---- */
  const A = {
    S, refs,
    snapshot, markup, svgFile, nameState, problems, fixIds, applyFixes, bump,
    onDown, onMove, onUp, onDblClick, onLeave,
    setTool, setEraser, del, dup, reorder, undo, redo, nudge, selectAll, group, ungroup, align, distribute, centerInFrame, autoLayoutDialog, clearAll, newIcon, applyCode, importFile,
    tour, dismissCoach, loadStarter, loadReference, clearReference, save, submit, shareLink, finishDraft,
    changed, refreshAll, lintOnly, saveDraft, pushHist, setSel, expand, isSel, one,
    load,
    setName(v) { S.doc.name = v.toLowerCase().replace(/\s+/g, '-'); S.dirty = true; saveDraft(); lintOnly(); },
    setTags(v) { S.doc.tags = v; saveDraft(); lintOnly(); },
    setCategory(v) { S.doc.category = v; saveDraft(); lintOnly(); },
    setStroke(v) { S.doc.stroke = +v; S.dirty = true; saveDraft(); lintOnly(); },
    commitStroke() { pushHist(); bump(); },
    setCap(v) { S.doc.cap = v; changed(); },
    setJoin(v) { S.doc.join = v; changed(); },
    setFrame(v) { S.doc.frame = v; S.dirty = true; saveDraft(); bump(); },
    setSnap(v) { S.snap = parseFloat(v); bump(); },
    setSides(v) { S.sides = v; bump(); },
    toggleGuides() { S.showGuides = !S.showGuides; bump(); },
    setPc(v) { S.doc.pc = v; saveDraft(); bump(); },
    setPb(v) { S.doc.pb = v; saveDraft(); bump(); },
    resetPreview() { S.doc.pc = ''; S.doc.pb = ''; bump(); },
    setRefOp(v) { S.refOp = +v; bump(); },
    addGuide(axis, v) {
      const g = r2(sn(v)); S.doc.guides.push({ a: axis, v: g }); S.dirty = true; saveDraft(); bump();
      toast('Guide added at ' + axis.toUpperCase() + ' = ' + g + '. Shapes snap to it.', 'info', { log: false, timeout: 1800 });
    },
    removeGuide(i) { S.doc.guides.splice(i, 1); S.dirty = true; saveDraft(); bump(); },
    /** shape property edits from the Selection panel */
    editShape(fn, commit = true) { fn(); if (commit) changed(); else { S.rev++; bump(); } },
    needShapes() { if (!S.doc.shapes.length) { toast('Draw something first.', 'warning'); return true; } return false; },
    fixOne(id) { applyFixes([id]); },
    fixAll(ids) { const n = applyFixes(ids); toast(n + ' fixes applied', 'success', { log: false }); },

    onKey(e) {
      const t = e.target, tag = (t.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || t.isContentEditable) return;
      if (document.querySelector('.modal-back,.palette-back')) return;
      const k = e.key, mod = e.ctrlKey || e.metaKey, lk = k.toLowerCase();
      if (mod && lk === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
      else if (mod && lk === 'y') { e.preventDefault(); redo(); }
      else if (mod && lk === 'd') { e.preventDefault(); dup(); }
      else if (mod && lk === 'a') { e.preventDefault(); selectAll(); }
      else if (mod && lk === 'g') { e.preventDefault(); if (e.shiftKey) ungroup(); else group(); }
      else if (mod && lk === 's') { e.preventDefault(); save(); }
      else if (mod) return;
      else if (k === 'Delete' || k === 'Backspace') {
        if (S.draft && S.tool === 'pen') { e.preventDefault(); S.draft.pts.pop(); if (!S.draft.pts.length) S.draft = null; bumpDraw(); }
        else if (S.sels.length) { e.preventDefault(); del(); }
      }
      else if (k === 'Enter') { if (S.draft) { e.preventDefault(); finishDraft(); } }
      else if (k === 'Escape') { if (S.draft) { S.draft = null; bumpDraw(); } else if (S.sels.length) { S.sels = []; bumpDraw(); } }
      else if (k.indexOf('Arrow') === 0 && S.sels.length) { e.preventDefault(); const m = e.shiftKey ? 2 : 1; nudge(k === 'ArrowLeft' ? -m : k === 'ArrowRight' ? m : 0, k === 'ArrowUp' ? -m : k === 'ArrowDown' ? m : 0); }
      else if (k === '[') reorder(-1); else if (k === ']') reorder(1);
      else if (TOOL_KEYS[lk]) setTool(TOOL_KEYS[lk]);
    },
    attach() { alive = true; },
    dispose() { alive = false; if (saveTimer) writeDraft(); clearTimeout(simTimer); disposeMeasurer(); },

    /* test hooks */
    testApi: {
      getState: () => S.doc,
      setState(p) { Object.assign(S.doc, p); S.sels = S.sels.filter((i) => i < S.doc.shapes.length); refreshAll(); return S.doc; },
      importSvg, docMarkup,
    },
  };
  return A;
}
