/* Small React bodies for Studio dialogs (auto layout, tour, quality gate, send). */
import { useState } from 'react';
import Icon from '../../components/Icon.jsx';
import CodeBlock from '../../components/CodeBlock.jsx';

/** `o` is a plain object the dialog's Apply button reads: { dir, gap, align, ctr } */
export function AutoLayoutForm({ o, count }) {
  const [, force] = useState(0);
  const set = (k) => (e) => { o[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; force((n) => n + 1); };
  return (
    <div className="grid" style={{ gap: 12 }}>
      <p className="muted" style={{ margin: 0 }}>Arranges {count > 1 ? `the ${count} selected shapes` : 'all shapes'} in a neat row or column with equal spacing. Grouped shapes are treated as one item.</p>
      <label className="field"><span>Direction</span><select value={o.dir} onChange={set('dir')}><option value="row">Horizontal (row)</option><option value="col">Vertical (column)</option></select></label>
      <label className="field"><span>Gap between items (px)</span><input type="number" min="0" max="12" step="0.5" value={o.gap} onChange={set('gap')} /></label>
      <label className="field"><span>Cross-axis alignment</span><select value={o.align} onChange={set('align')}>{['start', 'center', 'end'].map((v) => <option key={v}>{v}</option>)}</select></label>
      <label className="check"><input type="checkbox" checked={o.ctr} onChange={set('ctr')} />Centre the result in the frame</label>
    </div>
  );
}

const STEPS = [
  ['grid', 'Start with the frame', 'Pick a keyline frame (square, circle, portrait, landscape) above the canvas. Your icon should fill it, not touch the edges.'],
  ['square', 'Draw simple shapes', 'Use the tools on the left (R, C, L, P). Keep snapping on at ½ px so every point sits on the grid.'],
  ['ruler', 'Use rulers & guides', 'Click a ruler to drop a guide. Shapes snap to guides, so details line up.'],
  ['align-center', 'Align and centre', 'Select several shapes, then use the align bar, Auto layout or “Centre in frame”.'],
  ['check-circle', 'Watch the checklist', 'The Icon tab checks every rule live and offers one-click fixes. Invalid icons cannot be saved or sent.'],
  ['mail-send', 'Save or send', 'Save to My icons to use it instantly. If it is original, send it to the team — good ones join the library.'],
];
export function Tour({ api }) {
  const [i, setI] = useState(0); const st = STEPS[i];
  return (
    <div style={{ display: 'grid', gap: 12, justifyItems: 'center', textAlign: 'center', padding: '8px 4px' }}>
      <span className="badge" style={{ fontSize: '.8rem' }}>Step {i + 1} of {STEPS.length}</span>
      <span style={{ fontSize: '3rem', color: 'var(--accent)' }}><Icon name={st[0]} /></span>
      <h3 style={{ margin: 0 }}>{st[1]}</h3>
      <p className="muted" style={{ margin: 0, maxWidth: '38ch' }}>{st[2]}</p>
      <div className="row" style={{ justifyContent: 'center' }}>
        <button className="btn" type="button" disabled={i === 0} onClick={() => setI(i - 1)}>Back</button>
        {i < STEPS.length - 1 ? <button className="btn btn-primary" type="button" onClick={() => setI(i + 1)}>Next</button> : <button className="btn btn-primary" type="button" onClick={api.close}>Start drawing</button>}
      </div>
    </div>
  );
}

export function GateBody({ kind, list, canFix }) {
  return (
    <div className="grid" style={{ gap: 10 }}>
      <p style={{ margin: 0 }}>{kind === 'send' ? 'Skyee keeps every icon consistent. Fix the points below and send again:' : 'This icon cannot be saved as it is:'}</p>
      <ul className="gate-list">{list.map((p, i) => <li key={i}><Icon name="alert-triangle" /><span>{p.msg}</span></li>)}</ul>
      {canFix ? <p className="muted" style={{ margin: 0, fontSize: '.86rem' }}>Most of these can be fixed automatically — “Fix all” will adjust your drawing (you can undo with Ctrl+Z).</p> : null}
    </div>
  );
}

export function DeliverBody({ name, email, text }) {
  return (
    <div className="grid" style={{ gap: 12 }}>
      <p style={{ margin: 0 }}>Your file <b>{name}.svg</b> was downloaded. Attach it to an email {email ? <>to <b>{email}</b>.</> : 'to the Skyee team.'}</p>
      <CodeBlock code={text} lang="text" label="email text" />
      {email ? null : <p className="muted" style={{ margin: 0, fontSize: '.85rem' }}>The maintainers have not published an email address yet. Copy the text above and send it with the file once they do.</p>}
    </div>
  );
}
