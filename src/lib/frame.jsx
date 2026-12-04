/* Shared preview pieces: sandboxed iframe frame, theme select, device switch, full-page builder. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { CFG } from '../config.js';
import { store } from '../lib/store.js';
import { THEMES } from '../lib/ui-kit.js';
import Icon from '../components/Icon.jsx';

export const UI_CSS = '/ui/skyee.css';
export const DEVICES = [['100%', 'Desktop', 'monitor'], ['768px', 'Tablet', 'tablet'], ['390px', 'Mobile', 'smartphone']];
export const uiBase = () => (CFG.website ? CFG.website + '/ui/' : 'https://cdn.jsdelivr.net/npm/' + CFG.uiNpm + '@' + CFG.version + '/');
export const iconCss = () => CFG.cdnBase + 'skyee-icons.min.css';

/* Builds the document shown inside preview iframes. Tiny script reports its height to the parent. */
export function srcDoc(body, theme, { pad = true, id = '', css = '', open = false } = {}) {
  return '<!doctype html><html lang="en" data-sky-theme="' + theme + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    + '<link rel="stylesheet" href="' + location.origin + '/dist/skyee-icons.css"><link rel="stylesheet" href="' + location.origin + UI_CSS + '">'
    + '<style>html,body{margin:0}body.sky{' + (pad ? 'padding:24px;' : '') + '}' + css + '</style></head><body class="sky">' + body
    + '<script src="' + location.origin + '/ui/skyee.js"></script>'
    + '<script>(function(){var id=' + JSON.stringify(id) + ';function s(){parent.postMessage({skyh:Math.ceil(document.documentElement.scrollHeight),id:id},"*")}addEventListener("load",s);if(window.ResizeObserver)new ResizeObserver(s).observe(document.body);setTimeout(s,150)})()</script>' + (open ? '<script>setTimeout(function(){var m=document.querySelector(".sky-modal,.sky-offcanvas");if(m)m.classList.add("sky-show")},120)</script>' : '') + '</body></html>';
}
/* A complete, copy-paste-ready HTML page that uses the published CDN files. */
export function fullPage(body, theme) {
  const b = uiBase(), min = CFG.website ? '' : '';
  void min;
  return '<!doctype html>\n<html lang="en" data-sky-theme="' + theme + '">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>My Skyee page</title>\n'
    + '  <link rel="stylesheet" href="' + iconCss() + '">\n  <link rel="stylesheet" href="' + b + 'skyee.min.css">\n</head>\n<body class="sky">\n'
    + body.split('\n').map((l) => (l ? '  ' + l : l)).join('\n') + '\n  <script src="' + b + 'skyee.min.js" defer></script>\n</body>\n</html>\n';
}

let frameId = 0;
export function Frame({ html, theme, width = '100%', minH = 200, maxH = 760, pad = true, title = 'Preview', vw = 0, css = '' }) {
  const [h, setH] = useState(minH); const [cw, setCw] = useState(0); const id = useMemo(() => 'f' + ++frameId, []);
  const box = useRef(null);
  const doc = useMemo(() => srcDoc(html, theme, { pad, id, css }), [html, theme, pad, id, css]);
  useEffect(() => {
    const on = (e) => { if (e.data && e.data.id === id && typeof e.data.skyh === 'number') setH(Math.min(Math.max(e.data.skyh + 2, minH), maxH)); };
    window.addEventListener('message', on); return () => window.removeEventListener('message', on);
  }, [id, minH, maxH]);
  useEffect(() => {
    if (!vw || !box.current || !window.ResizeObserver) return undefined;
    const ro = new ResizeObserver(() => setCw(box.current ? box.current.clientWidth : 0)); ro.observe(box.current); return () => ro.disconnect();
  }, [vw]);
  /* vw = "virtual viewport width": renders the preview as on a desktop screen, scaled down to fit (so md- breakpoints show their desktop layout) */
  const sc = vw && cw && cw < vw ? cw / vw : 1;
  return (
    <div className="ui-frame" style={{ maxWidth: width }} ref={box}>
      {vw && sc < 1 ? (
        <div style={{ height: h * sc, overflow: 'hidden' }}>
          <iframe title={title} srcDoc={doc} style={{ width: vw, height: h, transform: 'scale(' + sc + ')', transformOrigin: '0 0', maxWidth: 'none' }} sandbox="allow-scripts allow-modals allow-popups" loading="lazy" />
        </div>
      ) : <iframe title={title} srcDoc={doc} style={{ height: h }} sandbox="allow-scripts allow-modals allow-popups" loading="lazy" />}
    </div>
  );
}

export function useUiTheme() {
  const [t, setT] = useState(store.get('ui-theme', 'navy'));
  const set = (v) => { setT(v); store.set('ui-theme', v); };
  return [t, set];
}
export function ThemeSelect({ value, onChange }) {
  return (
    <label className="ui-sel"><Icon name="palette" /><span className="sr-only">Theme</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} aria-label="Preview theme">
        {THEMES.map((t) => <option key={t.id} value={t.id}>{t.id}</option>)}
      </select></label>
  );
}
export function DeviceSeg({ value, onChange }) {
  return <div className="seg" role="group" aria-label="Preview width">{DEVICES.map((d) => <button key={d[0]} type="button" aria-pressed={value === d[0]} onClick={() => onChange(d[0])} title={d[1]}><Icon name={d[2]} /><span className="ui-hide-sm">{d[1]}</span></button>)}</div>;
}
