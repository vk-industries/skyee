/* Creation Studio. Layout goal: every tool is visible at once, no page scrolling.
 *   ┌ icon bar:  name · Save · Send · status · New · Import · Share · Guide
 *   ├ tool rail  │ options bar + align bar + canvas (+ real-size preview) │ tabbed panel
 * The model/behaviour lives in studio/controller.jsx (plain mutable state + actions); this file only renders it. */
import { useEffect, useMemo, useReducer, useState } from 'react';
import { SkyeeIcons } from '../lib/skyee-icons.js';
import { copy, download, svgToPng } from '../lib/files.js';
import { maskRule } from '../lib/code.js';
import { toast } from '../lib/toast.jsx';
import { BLOCK, WARN } from '../lib/studio-check.js';
import Icon from '../components/Icon.jsx';
import BusyButton from '../components/BusyButton.jsx';
import { createStudio, STARTERS, FIX_LABELS } from './studio/controller.jsx';
import { shapeMarkup, handleList, boxes, unionOf, r2 } from './studio/geometry.js';

const FRAMES = [['square', 'Square keyline (20)'], ['circle', 'Circle keyline (20)'], ['portrait', 'Portrait (16×20)'], ['landscape', 'Landscape (20×16)'], ['none', 'No keyline']];
const TOOLS = [['select', 'cursor', 'Select (V)'], ['pen', 'polyline', 'Pen / polyline (P)'], ['brush', 'pen-nib', 'Freehand pen (B)'], ['eraser', '@eraser', 'Eraser (X)'], ['line', 'line', 'Line (L)'], ['rect', 'square', 'Rectangle (R)'], ['circle', 'circle', 'Circle (C)'], ['ellipse', 'ellipse', 'Ellipse (E)'], ['polygon', 'hexagon', 'Polygon (Y)'], ['star', 'star', 'Star (S)']];
const NAMES = { rect: 'Rectangle', circle: 'Circle', ellipse: 'Ellipse', line: 'Line', poly: 'Polyline', path: 'Path' };
const TICON = { rect: 'square', circle: 'circle', ellipse: 'ellipse', line: 'line', poly: 'polyline', path: 'bezier' };
const HINTS = {
  select: 'Click to select · Shift-click or drag a box for several · drag to move (Alt skips snapping) · drag the dots to resize.',
  pen: 'Click to add points · double-click or Enter to finish · click the first point to close.',
  brush: 'Hold and drag to draw freely. The line is smoothed and simplified when you let go.',
  eraser: 'Drag over lines to rub them out — polylines are cut where you pass, other shapes are removed. Set the size in the options bar. Undo with Ctrl/⌘ Z.',
  line: 'Drag to draw a line.', rect: 'Drag to draw a rectangle.', circle: 'Drag from the centre to set the radius.', ellipse: 'Drag to set the horizontal and vertical radius.',
  polygon: 'Drag from the centre. Set the number of sides in the options bar.', star: 'Drag from the centre. Set the number of points in the options bar.',
};
const RULES = [
  [true, 'Draw on the 24 px grid with 1 px of space around the edge.'], [true, 'Use stroke 2 px, round caps and round joins — like every Skyee icon.'],
  [true, 'One clear idea per icon. Aim for 3–8 shapes that stay readable at 16 px.'], [true, 'Keep corners the same: radius 2–3 for boxes, 45° or 90° for lines.'],
  [true, 'Centre it, then align details with the grid and guides.'], [false, 'Copying an existing icon, a logo or a trademarked character.'],
  [false, 'Tiny details, hairlines, gradients, text or many solid fills.'], [false, 'Different stroke widths, sharp miter corners or off-grid points.'],
];
const GRID = (() => {
  const out = [];
  for (let i = 0; i <= 24; i++) {
    const major = i % 4 === 0, st = { stroke: `var(--${major ? 'line-strong' : 'line'})`, strokeWidth: major ? 0.06 : 0.035 };
    out.push(<line key={'v' + i} x1={i} y1={0} x2={i} y2={24} style={st} />, <line key={'h' + i} x1={0} y1={i} x2={24} y2={i} style={st} />);
  }
  return out;
})();

/* ───────── canvas ───────── */
function KeyFrame({ frame }) {
  if (frame === 'none') return null;
  return (
    <g className="keyg" style={{ fill: 'none', stroke: 'var(--accent)', strokeWidth: 0.07, strokeDasharray: '.4 .3', opacity: 0.75, pointerEvents: 'none' }}>
      <rect x="2" y="2" width="20" height="20" style={{ opacity: 0.35 }} />
      {frame === 'square' ? <rect x="2" y="2" width="20" height="20" rx="2" /> : null}
      {frame === 'circle' ? <circle cx="12" cy="12" r="10" /> : null}
      {frame === 'portrait' ? <rect x="4" y="2" width="16" height="20" rx="2" /> : null}
      {frame === 'landscape' ? <rect x="2" y="4" width="20" height="16" rx="2" /> : null}
      <line x1="12" y1="0" x2="12" y2="24" /><line x1="0" y1="12" x2="24" y2="12" />
    </g>
  );
}
function Ruler({ A, axis }) {
  const ticks = [];
  for (let i = 0; i <= 24; i++) ticks.push(<i key={i} className={'tk' + (i % 4 === 0 ? ' mj' : '')} style={{ [axis === 'x' ? 'left' : 'top']: (i / 24 * 100) + '%' }}>{i % 4 === 0 ? <b>{i}</b> : null}</i>);
  const click = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    A.addGuide(axis, axis === 'x' ? (e.clientX - r.left) / r.width * 24 : (e.clientY - r.top) / r.height * 24);
  };
  return (
    <div className={`ruler ruler-${axis}`} role="button" title={`Click to add a ${axis === 'x' ? 'vertical' : 'horizontal'} guide`} aria-label={`Add ${axis === 'x' ? 'vertical' : 'horizontal'} guide`} onClick={click}>
      {ticks}<i className="mk" ref={(el) => { A.refs[axis === 'x' ? 'mx' : 'my'] = el; }} />
    </div>
  );
}
function Canvas({ A }) {
  const S = A.S, doc = S.doc, draft = S.penTmp || S.draft;
  const shapes = doc.shapes.map((sh, i) => `<g class="shp" data-i="${i}"${S.sels.includes(i) ? ' style="color:var(--accent)"' : ''}>${shapeMarkup(sh)}</g>`).join('');
  let handles = null;
  if (S.tool === 'select') {
    if (S.sels.length > 1) {
      const u = unionOf(boxes(doc), S.sels);
      if (u) handles = <rect x={u.l} y={u.t} width={u.w} height={u.h} style={{ fill: 'none', stroke: 'var(--accent)', strokeWidth: 0.08, strokeDasharray: '.3 .25' }} pointerEvents="none" />;
    } else if (S.sels.length === 1 && doc.shapes[S.sels[0]] && !doc.shapes[S.sels[0]].grp) {
      handles = handleList(doc.shapes[S.sels[0]]).map((hd) => {
        const mid = /^m\d+$/.test(hd[0]);
        return <circle key={hd[0]} cx={hd[1]} cy={hd[2]} r={mid ? 0.28 : 0.42} data-h={hd[0]} style={{ fill: mid ? 'var(--surface)' : 'var(--accent)', stroke: 'var(--accent)', strokeWidth: 0.1, cursor: mid ? 'copy' : 'grab' }} />;
      });
    }
  }
  const sw = { strokeWidth: doc.stroke, strokeLinecap: doc.cap, strokeLinejoin: doc.join };
  const mq = S.marquee;
  return (
    <div className="stage-grid">
      <div className="ruler-corner" aria-hidden="true"><Icon name="ruler" /></div>
      <Ruler A={A} axis="x" /><Ruler A={A} axis="y" />
      <svg className="canvas" viewBox="0 0 24 24" data-tool={S.tool} role="img" aria-label="Icon drawing canvas, 24 by 24 grid" tabIndex={0} ref={(el) => { A.refs.svg = el; }}
        onPointerDown={A.onDown} onPointerMove={A.onMove} onPointerUp={A.onUp} onPointerCancel={A.onUp} onPointerLeave={A.onLeave} onDoubleClick={A.onDblClick}>
        <rect x="0" y="0" width="24" height="24" style={{ fill: doc.pb || 'var(--surface)', stroke: 'var(--line-strong)', strokeWidth: 0.08 }} />
        {S.refImg ? <image href={S.refImg} x="0" y="0" width="24" height="24" preserveAspectRatio="xMidYMid meet" style={{ pointerEvents: 'none', opacity: S.refOp }} /> : null}
        {S.showGuides ? <g className="gridg">{GRID}</g> : null}
        {S.showGuides ? <KeyFrame frame={doc.frame} /> : null}
        <g className="content" fill="none" stroke="currentColor" {...sw} style={{ color: doc.pc || 'var(--text)' }} dangerouslySetInnerHTML={{ __html: shapes }} />
        {S.showGuides ? <g pointerEvents="none">{doc.guides.map((g, i) => (g.a === 'x'
          ? <line key={i} x1={g.v} y1={-2} x2={g.v} y2={26} style={{ stroke: '#d946ef', strokeWidth: 0.07 }} />
          : <line key={i} x1={-2} y1={g.v} x2={26} y2={g.v} style={{ stroke: '#d946ef', strokeWidth: 0.07 }} />))}</g> : null}
        <g fill="none" stroke="currentColor" {...sw} pointerEvents="none" style={{ color: 'var(--accent)', opacity: 0.75 }} dangerouslySetInnerHTML={{ __html: draft ? shapeMarkup(draft) : '' }} />
        {S.tool === 'eraser' && S.eraserPos ? <circle cx={S.eraserPos.x} cy={S.eraserPos.y} r={S.eraser} fill="currentColor" fillOpacity=".1" stroke="currentColor" strokeWidth=".08" style={{ color: 'var(--accent)' }} pointerEvents="none" /> : null}
        {mq ? <rect x={mq.l} y={mq.t} width={mq.w} height={mq.h} fill="currentColor" fillOpacity=".08" stroke="currentColor" strokeWidth=".06" strokeDasharray=".3 .25" style={{ color: 'var(--accent)' }} pointerEvents="none" /> : null}
        <g pointerEvents="none">{S.smart.map((l, i) => (l[0] === 'x'
          ? <line key={i} x1={l[1]} y1={-2} x2={l[1]} y2={26} style={{ stroke: '#ff4fa3', strokeWidth: 0.06, strokeDasharray: '.3 .2' }} />
          : <line key={i} x1={-2} y1={l[1]} x2={26} y2={l[1]} style={{ stroke: '#ff4fa3', strokeWidth: 0.06, strokeDasharray: '.3 .2' }} />))}</g>
        <g>{handles}</g>
      </svg>
    </div>
  );
}

/* ───────── small building blocks ───────── */
const IB = ({ ic, title, onClick, disabled, pressed }) => <button className="btn-icon btn-sm" type="button" title={title} aria-label={title} disabled={disabled} aria-pressed={pressed} onClick={onClick}><Icon name={ic} /></button>;
const H3 = ({ children }) => <h3 style={{ margin: 0 }}>{children}</h3>;

function Num({ A, sh, k, label, min }) {
  const v = r2(sh[k] || 0);
  const commit = (e) => { const n = parseFloat(e.target.value); if (isNaN(n)) { e.target.value = v; return; } if (n !== sh[k]) A.editShape(() => { sh[k] = n; }); };
  return <label>{label}<input key={`${sh.id}-${k}-${v}`} type="number" step={A.S.snap || 0.5} min={min} defaultValue={v} onBlur={commit} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} /></label>;
}

function Style({ A, list }) {
  const cur = list[0].op == null ? 1 : list[0].op;
  const live = (fn) => A.editShape(fn, false);
  return (
    <>
      <div className="row">
        <label className="check"><input type="checkbox" checked={list.every((x) => x.fill)} onChange={(e) => A.editShape(() => list.forEach((x) => { x.fill = e.target.checked; }))} />Fill</label>
        <label className="check"><input type="checkbox" checked={list.every((x) => x.stroke !== false)} onChange={(e) => A.editShape(() => list.forEach((x) => { x.stroke = e.target.checked; }))} />Stroke</label>
        <label className="check" title="Colours this shape with CSS variable --sky-icon-secondary (duotone icons). Falls back to the main colour."><input type="checkbox" checked={list.every((x) => x.sec)} onChange={(e) => A.editShape(() => list.forEach((x) => { x.sec = e.target.checked; }))} />Secondary colour</label>
      </div>
      <div className="ctrl-row"><span>Opacity</span><input type="range" min="0.1" max="1" step="0.05" value={cur} aria-label="Opacity" onChange={(e) => live(() => list.forEach((x) => { x.op = +e.target.value; }))} onPointerUp={() => A.changed()} onKeyUp={() => A.changed()} /></div>
    </>
  );
}

/* ───────── panel tabs ───────── */
function IconTab({ A, lint, ns }) {
  const S = A.S, doc = S.doc, sim = S.simState, ids = A.fixIds(lint);
  const row = (ok, text, fix, key) => (
    <div key={key} className={ok ? 'ok' : 'bad'}><Icon name={ok ? 'check-circle' : 'alert-triangle'} /><span style={{ color: 'var(--text)', flex: 1 }}>{text}</span>
      {fix && FIX_LABELS[fix] ? <button className="btn btn-sm" type="button" onClick={() => A.fixOne(fix)}>{FIX_LABELS[fix]}</button> : null}</div>
  );
  const rows = [];
  if (!doc.shapes.length) rows.push(row(false, 'Draw at least one shape', null, 'empty'));
  lint.forEach((p) => { if (p.id !== 'empty') rows.push(row(false, p.msg, p.fix, p.id)); });
  if (sim && sim.score >= BLOCK) rows.push(row(false, `Too similar to “${sim.name}” (${Math.round(sim.score * 100)}%). Make it your own.`, null, 'sim'));
  else if (sim && sim.score >= WARN) rows.push(row(false, `Quite close to “${sim.name}” (${Math.round(sim.score * 100)}%). Try a more distinct shape.`, null, 'sim'));
  if (doc.shapes.length && !lint.length) rows.push(row(true, sim && sim.score >= WARN ? 'Passes the style rules.' : 'Ready — passes every Skyee rule and looks unique.', null, 'ok'));
  const cats = useMemo(() => { const c = {}; SkyeeIcons.list().forEach((i) => { if (!i.custom) c[i.category] = 1; }); return ['custom', ...Object.keys(c)]; }, []);
  return (
    <>
      <div className={'field-err' + (ns.ok ? ' ok-text' : '')} role="status">{ns.msg}</div>
      <div className="grid c2" style={{ gap: 8 }}>
        <label className="field"><span>Category</span><select aria-label="Category" value={doc.category} onChange={(e) => A.setCategory(e.target.value)}>{cats.map((c) => <option key={c} value={c}>{c === 'custom' ? 'My icons (custom)' : c}</option>)}</select></label>
        <label className="field"><span>Tags</span><input type="text" placeholder="search words" aria-label="Tags" value={doc.tags} onChange={(e) => A.setTags(e.target.value)} /></label>
      </div>
      <H3>Checklist</H3>
      <div className="lint" aria-live="polite">{rows}</div>
      {ids.length > 1 ? <button className="btn btn-sm btn-primary" type="button" onClick={() => A.fixAll(ids)}><Icon name="check-circle" />Fix all ({ids.length})</button> : null}
    </>
  );
}

function ShapeTab({ A }) {
  const S = A.S, sels = S.sels, doc = S.doc;
  if (!sels.length) return <p className="muted" style={{ margin: 0, fontSize: '.88rem' }}>{doc.shapes.length ? 'Select a shape on the canvas or in Layers to edit its numbers, colour role and opacity.' : 'The canvas is empty. Pick a tool on the left and draw — or import an SVG.'}</p>;
  const list = sels.map((i) => doc.shapes[i]);
  if (sels.length > 1) {
    return (
      <>
        <p style={{ margin: 0, fontWeight: 600 }}>{sels.length} shapes selected</p>
        <Style A={A} list={list} />
        <div className="row">
          <button className="btn btn-sm" type="button" onClick={A.group}><Icon name="group" />Group</button>
          <button className="btn btn-sm" type="button" onClick={A.ungroup}><Icon name="ungroup" />Ungroup</button>
          <button className="btn btn-sm" type="button" onClick={A.dup}><Icon name="copy" />Duplicate</button>
          <button className="btn btn-sm btn-ghost" type="button" onClick={A.del}><Icon name="trash" />Delete</button>
        </div>
      </>
    );
  }
  const sh = list[0];
  const fields = { rect: [['x', 'X'], ['y', 'Y'], ['w', 'Width'], ['h', 'Height'], ['rx', 'Corner']], circle: [['cx', 'Cx'], ['cy', 'Cy'], ['r', 'Radius']], ellipse: [['cx', 'Cx'], ['cy', 'Cy'], ['rx', 'Rx'], ['ry', 'Ry']], line: [['x1', 'X1'], ['y1', 'Y1'], ['x2', 'X2'], ['y2', 'Y2']] }[sh.t];
  return (
    <>
      {fields && !sh.tf ? <div className="num-grid">{fields.map((f) => <Num key={f[0]} A={A} sh={sh} k={f[0]} label={f[1]} min={/^(x|y|cx|cy|x1|y1|x2|y2)$/.test(f[0]) ? undefined : 0} />)}</div> : null}
      {sh.t === 'poly' && !sh.tf ? (
        <>
          <label className="check"><input type="checkbox" checked={!!sh.closed} onChange={(e) => A.editShape(() => { sh.closed = e.target.checked; })} />Closed shape</label>
          <label className="check"><input type="checkbox" checked={!!sh.smooth} onChange={(e) => A.editShape(() => { sh.smooth = e.target.checked; })} />Smooth curves</label>
          <p className="muted" style={{ margin: 0, fontSize: '.8rem' }}>Tip: click the hollow dots on a segment to add a point.</p>
        </>
      ) : null}
      {sh.t === 'path' || sh.tf ? (
        <>
          {sh.t === 'path' ? <label className="field"><span>Path data (d)</span><textarea key={sh.id + sh.d} className="code-area" style={{ minHeight: 70 }} spellCheck="false" defaultValue={sh.d} onBlur={(e) => { if (e.target.value.trim() !== sh.d) A.editShape(() => { sh.d = e.target.value.trim(); }); }} /></label> : null}
          <p className="muted" style={{ margin: 0, fontSize: '.8rem' }}>This shape can be moved and aligned; edit its numbers in the Code tab.</p>
        </>
      ) : null}
      <Style A={A} list={[sh]} />
      <div className="row">
        <button className="btn btn-sm" type="button" onClick={A.dup}><Icon name="copy" />Duplicate</button>
        <button className="btn btn-sm" type="button" onClick={() => A.reorder(1)}><Icon name="arrow-up" />Forward</button>
        <button className="btn btn-sm" type="button" onClick={() => A.reorder(-1)}><Icon name="arrow-down" />Back</button>
        <button className="btn btn-sm btn-ghost" type="button" onClick={A.del}><Icon name="trash" />Delete</button>
      </div>
    </>
  );
}

function LayersTab({ A }) {
  const S = A.S;
  if (!S.doc.shapes.length) return <p className="muted" style={{ margin: 0, fontSize: '.86rem' }}>No shapes yet.</p>;
  const pick = (e, i) => {
    A.setTool('select');
    if (e.shiftKey) A.setSel(A.isSel(i) ? S.sels.filter((v) => v !== i) : S.sels.concat(A.expand(i))); else A.setSel(A.expand(i));
    A.bump();
  };
  return (
    <div className="layers">
      {S.doc.shapes.map((sh, i) => [sh, i]).reverse().map(([sh, i]) => (
        <div key={sh.id} className={'layer' + (A.isSel(i) ? ' on' : '')} role="button" tabIndex={0} onClick={(e) => pick(e, i)} onKeyDown={(e) => { if (e.key === 'Enter') pick(e, i); }}>
          <Icon name={TICON[sh.t] || 'bezier'} />
          <span>{NAMES[sh.t] || 'Shape'} <span className="muted">#{i + 1}</span>{sh.grp ? <span className="badge" style={{ marginLeft: 6 }}>group {sh.grp}</span> : null}</span>
          <button className="btn-icon btn-sm" aria-label="Delete shape" onClick={(e) => { e.stopPropagation(); A.S.sels = [i]; A.del(); }}><Icon name="trash" /></button>
        </div>
      ))}
    </div>
  );
}

function StyleTab({ A }) {
  const doc = A.S.doc;
  return (
    <>
      <div className="ctrl-row"><span>Stroke</span><div className="row" style={{ flexWrap: 'nowrap' }}>
        <div className="grow"><input type="range" min="0.5" max="3" step="0.25" value={doc.stroke} aria-label="Stroke width" onChange={(e) => A.setStroke(e.target.value)} onPointerUp={A.commitStroke} onKeyUp={A.commitStroke} /></div>
        <b style={{ fontFamily: 'var(--font-mono)', fontSize: '.84rem' }}>{doc.stroke} px</b></div></div>
      <div className="grid c2" style={{ gap: 8 }}>
        <select aria-label="Line cap" value={doc.cap} onChange={(e) => A.setCap(e.target.value)}>{['round', 'butt', 'square'].map((c) => <option key={c} value={c}>Cap: {c}</option>)}</select>
        <select aria-label="Line join" value={doc.join} onChange={(e) => A.setJoin(e.target.value)}>{['round', 'miter', 'bevel'].map((c) => <option key={c} value={c}>Join: {c}</option>)}</select>
      </div>
      <div className="ctrl-row"><span>Preview</span><div className="row">
        <input type="color" value={doc.pc || '#000000'} aria-label="Preview colour" onChange={(e) => A.setPc(e.target.value)} />
        <input type="color" value={doc.pb || '#ffffff'} aria-label="Preview background" onChange={(e) => A.setPb(e.target.value)} />
        <button className="btn btn-sm btn-ghost" type="button" onClick={A.resetPreview}>Reset</button></div></div>
      <p className="muted" style={{ margin: 0, fontSize: '.8rem' }}>Preview colours are only for you. Exported icons always use currentColor so users can restyle them with CSS.</p>
      <H3>Guides</H3>
      <div className="chips">
        {doc.guides.length ? doc.guides.map((g, i) => <span key={i} className="chip">{(g.a === 'x' ? 'X ' : 'Y ') + g.v}<button className="btn-icon btn-sm" style={{ width: 20, height: 20 }} aria-label="Remove guide" onClick={() => A.removeGuide(i)}><Icon name="x" /></button></span>)
          : <span className="muted" style={{ fontSize: '.82rem' }}>Click a ruler to add a guide. Shapes snap to guides.</span>}
      </div>
    </>
  );
}

function CodeTab({ A, markup }) {
  const S = A.S, doc = S.doc;
  const [pngSize, setPngSize] = useState(512); const [pngColor, setPngColor] = useState('#000000');
  const file = (size, color) => A.svgFile(size, color);
  const text = markup ? file(24).replace(/></g, '>\n<') : '';
  useEffect(() => { const t = A.refs.code; if (t && document.activeElement !== t) t.value = text; }); // keep in sync unless the user is typing
  const ok = () => !A.needShapes();
  return (
    <>
      <textarea className="code-area" ref={(el) => { A.refs.code = el; }} spellCheck="false" aria-label="SVG code" placeholder="Paste SVG code here and press “Apply code”…" defaultValue={text} />
      <div className="field-err" role="alert">{S.codeErr}</div>
      <div className="row">
        <button className="btn btn-sm" type="button" onClick={A.applyCode}><Icon name="check" />Apply code</button>
        <button className="btn btn-sm" type="button" onClick={() => { if (ok()) copy(file(24), 'SVG'); }}><Icon name="copy" />Copy SVG</button>
        <button className="btn btn-sm" type="button" onClick={() => { if (ok()) { download((doc.name || 'icon') + '.svg', file(24) + '\n', 'image/svg+xml'); toast('SVG downloaded', 'success', { log: false }); } }}><Icon name="download" />SVG</button>
      </div>
      <div className="row">
        <select aria-label="PNG size" style={{ width: 'auto' }} value={pngSize} onChange={(e) => setPngSize(+e.target.value)}>{[64, 128, 256, 512, 1024].map((z) => <option key={z} value={z}>{z} px</option>)}</select>
        <input type="color" value={pngColor} aria-label="PNG colour" onChange={(e) => setPngColor(e.target.value)} />
        <BusyButton className="btn btn-sm" busyLabel="Rendering…" onRun={async () => { if (!ok()) return; const b = await svgToPng(file(pngSize, pngColor), pngSize); download((doc.name || 'icon') + '-' + pngSize + '.png', b); toast(`PNG downloaded (${pngSize} px)`, 'success', { log: false }); }}><Icon name="image" />PNG</BusyButton>
      </div>
      <div className="row">
        <button className="btn btn-sm" type="button" onClick={() => { if (ok()) copy(maskRule(A.nameState().ok ? doc.name : 'my-icon', markup), 'CSS rule'); }}><Icon name="code" />Copy CSS</button>
        <button className="btn btn-sm" type="button" onClick={A.shareLink}><Icon name="share" />Share link</button>
      </div>
    </>
  );
}

function HelpTab({ A }) {
  const S = A.S;
  return (
    <>
      <button className="btn btn-sm" type="button" onClick={A.tour}><Icon name="help-circle" />How to draw (1 min)</button>
      <h4 style={{ margin: '4px 0 0' }}>Starters</h4>
      <div className="chips">{STARTERS.map((st) => <button key={st[0]} className="chip" type="button" onClick={() => A.loadStarter(st)}>{st[0]}</button>)}</div>
      <h4 style={{ margin: '4px 0 0' }}>Trace a reference</h4>
      <p className="muted" style={{ margin: 0, fontSize: '.82rem' }}>Place a sketch or photo under the grid and draw over it. It is only a guide — never exported.</p>
      <div className="row"><button className="btn btn-sm" type="button" onClick={() => A.refs.refFile && A.refs.refFile.click()}><Icon name="image" />Choose image</button>
        <input type="file" accept="image/*" aria-label="Reference image" style={{ display: 'none' }} ref={(el) => { A.refs.refFile = el; }} onChange={(e) => A.loadReference(e.target.files[0])} /></div>
      {S.refImg ? <div className="row"><input type="range" min="0.1" max="0.9" step="0.05" value={S.refOp} aria-label="Reference opacity" onChange={(e) => A.setRefOp(e.target.value)} /><button className="btn btn-sm btn-ghost" type="button" onClick={A.clearReference}><Icon name="trash" />Remove</button></div> : null}
      <details className="rules"><summary>Design rules — do &amp; don’t</summary>
        <ul className="rule-list">{RULES.map((r) => <li key={r[1]} className={r[0] ? 'do' : 'dont'}><Icon name={r[0] ? 'check-circle' : 'x-circle'} /><span>{r[1]}</span></li>)}</ul></details>
    </>
  );
}

/* ───────── page ───────── */
export default function Studio({ route }) {
  const [, force] = useReducer((n) => n + 1, 0);
  const [A] = useState(() => createStudio(force));
  const [tab, setTab] = useState('icon');
  const S = A.S, doc = S.doc;

  useEffect(() => { A.attach(); document.addEventListener('keydown', A.onKey); window.__skyStudio = A.testApi; return () => { document.removeEventListener('keydown', A.onKey); window.__skyStudio = null; A.dispose(); }; }, [A]);
  useEffect(() => { if (S.loadedHash !== route.hash) A.load(route.query, route.hash); }, [route.hash]); // eslint-disable-line react-hooks/exhaustive-deps

  const lint = useMemo(() => A.problems(), [S.rev]); // eslint-disable-line react-hooks/exhaustive-deps
  const ns = A.nameState(); const markup = A.markup();
  const errs = lint.filter((p) => p.lvl === 'err'); const sim = S.simState;
  const tooSimilar = sim && sim.score >= BLOCK;
  const status = !doc.shapes.length ? ['Draw a shape', 'empty'] : (errs.length || tooSimilar) ? [`${errs.length + (tooSimilar ? 1 : 0)} to fix`, 'bad'] : lint.length ? [`${lint.length} tip${lint.length === 1 ? '' : 's'}`, 'warn'] : ['Ready', 'ok'];
  const editingSame = S.editing && S.editing === doc.name;
  const tabs = [['icon', 'check-circle', 'Icon'], ['shape', 'cursor', 'Shape'], ['layers', 'layers', 'Layers'], ['style', 'sliders', 'Style'], ['code', 'code', 'Code'], ['help', 'help-circle', 'Help']];

  return (
    <div className="studio2">
      <div className="studio-bar">
        <input className="name-in" type="text" placeholder="icon-name" value={doc.name} autoComplete="off" spellCheck="false" aria-label="Icon name" aria-invalid={!ns.ok && !!doc.name ? true : undefined} ref={(el) => { A.refs.name = el; }} onChange={(e) => A.setName(e.target.value)} />
        <button className="btn btn-primary" type="button" title="Save to My icons (Ctrl+S)" onClick={A.save}><Icon name="save" />{editingSame ? 'Update' : 'Save'}</button>
        <button className="btn" type="button" title="Send to the Skyee team" onClick={A.submit}><Icon name="mail-send" />Send</button>
        <button type="button" className={`status status-${status[1]}`} onClick={() => setTab('icon')} title="Open the checklist"><Icon name={status[1] === 'ok' ? 'check-circle' : status[1] === 'empty' ? 'info' : 'alert-triangle'} />{status[0]}</button>
        {S.dirty ? <span className="badge" title="Draft is auto-saved in this browser">Unsaved</span> : null}
        <div className="grow" />
        <button className="btn btn-sm" type="button" onClick={A.newIcon}><Icon name="plus" />New</button>
        <button className="btn btn-sm" type="button" onClick={A.importFile}><Icon name="upload" />Import SVG</button>
        <button className="btn btn-sm" type="button" onClick={A.shareLink}><Icon name="share" /><span className="lbl">Share</span></button>
        <button className={'btn btn-sm' + (S.coach ? ' pulse' : '')} type="button" title="1-minute guide to drawing a Skyee icon" onClick={A.tour}><Icon name="help-circle" /><span className="lbl">Guide</span></button>
      </div>

      <div className="studio-body">
        <div className="tools" role="toolbar" aria-label="Drawing tools">
          {TOOLS.map((t) => <button key={t[0]} className="btn-icon" type="button" data-tool-btn={t[0]} title={t[2]} aria-label={t[2]} aria-pressed={S.tool === t[0]} onClick={() => A.setTool(t[0])}>{t[1] === '@eraser' ? <svg className="sky-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 20H9L4 15a2 2 0 0 1 0-3L12 4a2 2 0 0 1 3 0l5 5a2 2 0 0 1 0 3l-7 7"/><path d="M7 11l6 6"/></svg> : <Icon name={t[1]} />}</button>)}
          <hr />
          <button className="btn-icon" type="button" title="Undo (Ctrl+Z)" aria-label="Undo" disabled={S.hpos <= 0} onClick={A.undo}><Icon name="undo" /></button>
          <button className="btn-icon" type="button" title="Redo (Ctrl+Shift+Z)" aria-label="Redo" disabled={S.hpos >= S.hist.length - 1} onClick={A.redo}><Icon name="redo" /></button>
          <button className="btn-icon" type="button" title="Select all (Ctrl+A)" aria-label="Select all" onClick={A.selectAll}><Icon name="check-circle" /></button>
          <button className="btn-icon" type="button" title="Delete selected (Del)" aria-label="Delete selected" onClick={A.del}><Icon name="trash" /></button>
          <button className="btn-icon" type="button" title="Clear canvas" aria-label="Clear canvas" onClick={A.clearAll}><Icon name="x-circle" /></button>
        </div>

        <div className="stage-col">
          <div className="stage-bar">
            <select aria-label="Snap to grid" style={{ width: 'auto' }} value={String(S.snap)} onChange={(e) => A.setSnap(e.target.value)}>{[['0.5', 'Snap ½ px'], ['1', 'Snap 1 px'], ['0.25', 'Snap ¼ px'], ['0', 'Snap off']].map((o) => <option key={o[0]} value={o[0]}>{o[1]}</option>)}</select>
            <select aria-label="Keyline frame" style={{ width: 'auto' }} value={doc.frame} onChange={(e) => A.setFrame(e.target.value)}>{FRAMES.map((f) => <option key={f[0]} value={f[0]}>{f[1]}</option>)}</select>
            <button className={'btn btn-sm' + (S.showGuides ? ' on' : '')} type="button" aria-pressed={S.showGuides} onClick={A.toggleGuides}><Icon name="frame" />Grid &amp; guides</button>
            {S.tool === 'eraser' ? <label className="row" style={{ gap: 6, fontSize: '.84rem', fontWeight: 600 }}>Eraser size<input type="range" min="0.4" max="4" step="0.1" value={S.eraser} aria-label="Eraser size" onChange={(e) => A.setEraser(e.target.value)} /></label> : null}
            {S.tool === 'polygon' || S.tool === 'star' ? <label className="row" style={{ gap: 6, fontSize: '.84rem', fontWeight: 600 }}>{S.tool === 'star' ? 'Points' : 'Sides'}<input type="number" min="3" max="12" value={S.sides} aria-label="Number of sides or points" style={{ width: 64, padding: '4px 8px' }} onChange={(e) => A.setSides(e.target.value)} /></label> : null}
            <div className="grow" />
            <span className="muted mono coords" aria-hidden="true" ref={(el) => { A.refs.coords = el; }}>x –  y –</span>
          </div>
          <div className="stage-bar align-bar" role="toolbar" aria-label="Align, distribute and layout">
            <IB ic="align-left" title="Align left" onClick={() => A.align('left')} /><IB ic="align-center" title="Align horizontal centre" onClick={() => A.align('center')} /><IB ic="align-right" title="Align right" onClick={() => A.align('right')} />
            <span className="sep" /><IB ic="align-top" title="Align top" onClick={() => A.align('top')} /><IB ic="align-middle" title="Align vertical middle" onClick={() => A.align('middle')} /><IB ic="align-bottom" title="Align bottom" onClick={() => A.align('bottom')} />
            <span className="sep" /><IB ic="distribute-h" title="Distribute horizontally" onClick={() => A.distribute('h')} /><IB ic="distribute-v" title="Distribute vertically" onClick={() => A.distribute('v')} />
            <span className="sep" /><IB ic="group" title="Group (Ctrl+G)" onClick={A.group} /><IB ic="ungroup" title="Ungroup (Ctrl+Shift+G)" onClick={A.ungroup} />
            <span className="sep" /><IB ic="crosshair" title="Centre in frame" onClick={A.centerInFrame} />
            <button className="btn btn-sm" type="button" onClick={A.autoLayoutDialog}><Icon name="rows" />Auto layout</button>
          </div>
          <div className="stage"><Canvas A={A} /></div>
          <div className="stage-foot">
            <div className="hint">{HINTS[S.tool]}</div>
            <div className="sizes">
              {markup ? <>{[16, 20, 24, 32, 48].map((z) => <figure key={z}><span dangerouslySetInnerHTML={{ __html: SkyeeIcons.svg(null, { markup, size: z }) }} />{z}</figure>)}
                <button className="btn btn-primary btn-sm" type="button" tabIndex={-1} dangerouslySetInnerHTML={{ __html: SkyeeIcons.svg(null, { markup, size: 16 }) + '<span>Button</span>' }} /></>
                : <span className="muted" style={{ fontSize: '.84rem' }}>Your icon appears here at real sizes.</span>}
            </div>
          </div>
        </div>

        <div className="side">
          <div className="side-tabs" role="tablist" aria-label="Studio panels">
            {tabs.map((t) => (
              <button key={t[0]} type="button" role="tab" aria-selected={tab === t[0]} title={t[2]} data-tab={t[0]} onClick={() => setTab(t[0])}>
                <Icon name={t[1]} /><span>{t[2]}</span>{t[0] === 'shape' && S.sels.length ? <em>{S.sels.length}</em> : null}{t[0] === 'icon' && status[1] === 'bad' ? <em className="bad">!</em> : null}
              </button>
            ))}
          </div>
          <div className="side-body" role="tabpanel">
            {tab === 'icon' ? <IconTab A={A} lint={lint} ns={ns} /> : null}
            {tab === 'shape' ? <ShapeTab A={A} /> : null}
            {tab === 'layers' ? <LayersTab A={A} /> : null}
            {tab === 'style' ? <StyleTab A={A} /> : null}
            {tab === 'code' ? <CodeTab A={A} markup={markup} /> : null}
            {tab === 'help' ? <HelpTab A={A} /> : null}
          </div>
        </div>
      </div>
    </div>
  );
}
