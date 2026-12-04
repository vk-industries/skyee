/* Skyee — the CSS-library web app: component browser, templates, themes + theme builder, playground, get-started guide. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { CFG } from '../config.js';
import { store } from '../lib/store.js';
import { copy, download } from '../lib/files.js';
import { toast } from '../lib/toast.jsx';
import { KIT, CATS, TEMPLATES, THEMES } from '../lib/ui-kit.js';
import Icon from '../components/Icon.jsx';
import CodeBlock from '../components/CodeBlock.jsx';
import Gallery from './Gallery.jsx';

import { Frame, ThemeSelect, useUiTheme, DeviceSeg, srcDoc, fullPage, uiBase, iconCss, UI_CSS } from '../lib/frame.jsx';
export { Frame, ThemeSelect, useUiTheme, fullPage, uiBase, iconCss };

/* components browser lives in Gallery.jsx */

/* ───── Templates ───── */
function Templates({ tid }) {
  const [theme, setTheme] = useUiTheme(); const [dev, setDev] = useState('100%');
  const t = TEMPLATES.find((x) => x.id === tid);
  if (!t) {
    return (
      <div>
        <div className="ui-title"><h2>Ready-made page templates</h2><p className="muted">Full pages built only with Skyee classes — no custom CSS. Preview, copy or edit them.</p></div>
        <div className="ui-tgrid">
          {TEMPLATES.map((x) => (
            <article className="ui-tcard" key={x.id}>
              <a href={'#/ui/templates/' + x.id} className="ui-thumb" aria-label={'Preview ' + x.title}>
                <iframe title={x.title} tabIndex={-1} srcDoc={srcDoc(x.html, theme, { pad: false })} sandbox="allow-scripts" loading="lazy" />
              </a>
              <div className="ui-tinfo"><h3><Icon name={x.ic} />{x.title}</h3><p className="muted">{x.desc}</p>
                <div className="row"><a className="btn btn-sm btn-primary" href={'#/ui/templates/' + x.id}>Preview</a><a className="btn btn-sm" href={'#/ui/playground?t=' + x.id}>Edit</a></div></div>
            </article>))}
        </div>
      </div>
    );
  }
  return (
    <div>
      <div className="ui-title"><a className="ui-back" href="#/ui/templates"><Icon name="arrow-left" />All templates</a><h2>{t.title}</h2><p className="muted">{t.desc}</p></div>
      <div className="ui-toolbar"><ThemeSelect value={theme} onChange={setTheme} /><DeviceSeg value={dev} onChange={setDev} /><div className="grow" />
        <a className="btn btn-sm" href={'#/ui/playground?t=' + t.id}><Icon name="edit" />Edit in playground</a>
        <button className="btn btn-sm" type="button" onClick={() => download(t.id + '.html', fullPage(t.html, theme), 'text/html')}><Icon name="download" />Download .html</button>
        <button className="btn btn-sm btn-primary" type="button" onClick={() => copy(fullPage(t.html, theme), t.title + ' page')}><Icon name="copy" />Copy full page</button></div>
      <div className="ui-stage"><Frame html={t.html} theme={theme} width={dev} minH={520} maxH={900} pad={false} title={t.title + ' template'} /></div>
      <h3 className="ui-h3">HTML</h3><CodeBlock code={t.html} lang="html" label={t.title + ' HTML'} />
    </div>
  );
}

/* ───── Themes + builder ───── */
const hex = (v) => /^#[0-9a-f]{6}$/i.test(v);
function Themes() {
  const [theme, setTheme] = useUiTheme();
  const [b, setB] = useState(store.get('ui-builder', { name: 'brand', primary: '#6d28d9', accent: '#8b5cf6', dark: false, radius: 12 }));
  useEffect(() => { store.set('ui-builder', b); }, [b]);
  const css = useMemo(() => {
    const p = hex(b.primary) ? b.primary : '#051329', a = hex(b.accent) ? b.accent : p;
    const n = (b.name || 'brand').toLowerCase().replace(/[^a-z0-9-]/g, '-');
    const L = b.dark
      ? `  --sky-primary: color-mix(in srgb, ${p} 55%, #fff);\n  --sky-primary-ink: #060912;\n  --sky-accent: ${a};\n  --sky-bg: color-mix(in srgb, ${p} 9%, #04060c);\n  --sky-surface: color-mix(in srgb, ${p} 15%, #04060c);\n  --sky-surface-2: color-mix(in srgb, ${p} 22%, #04060c);\n  --sky-line: color-mix(in srgb, ${p} 32%, #04060c);\n  --sky-line-strong: color-mix(in srgb, ${p} 45%, #04060c);\n  --sky-text: #f5f7ff;\n  --sky-muted: #aab4cc;\n  color-scheme: dark;`
      : `  --sky-primary: ${p};\n  --sky-accent: ${a};\n  --sky-surface-2: color-mix(in srgb, ${p} 6%, #fff);\n  --sky-line: color-mix(in srgb, ${p} 14%, #fff);\n  --sky-line-strong: color-mix(in srgb, ${p} 30%, #fff);`;
    return `[data-sky-theme="${n}"] {\n${L}\n  --sky-radius: ${b.radius}px;\n  --sky-radius-sm: ${Math.max(4, Math.round(b.radius * 0.66))}px;\n}`;
  }, [b]);
  const tokens = useMemo(() => JSON.stringify({ [b.name || 'brand']: { primary: { value: b.primary, type: 'color' }, accent: { value: b.accent, type: 'color' }, radius: { value: b.radius + 'px', type: 'borderRadius' }, mode: { value: b.dark ? 'dark' : 'light', type: 'other' } } }, null, 2), [b]);
  const nm = (b.name || 'brand').toLowerCase().replace(/[^a-z0-9-]/g, '-');
  const demo = `<style>${css}</style><div class="sky-card sky-card-body sky-stack" data-sky-theme="${nm}"><div class="sky-row"><span class="sky-badge">New</span><span class="sky-badge sky-solid sky-success">Live</span></div><h3 class="sky-mb-0">Your brand theme</h3><p class="sky-text-muted sky-mb-0">Buttons, inputs and cards follow your colours.</p><input class="sky-input" placeholder="Type here"><div class="sky-row"><button class="sky-btn">Primary</button><button class="sky-btn sky-outline">Outline</button><button class="sky-btn sky-soft">Soft</button></div><div class="sky-progress"><span style="--sky-value:64%"></span></div></div>`;
  return (
    <div>
      <div className="ui-title"><h2>50 themes + your own</h2><p className="muted">Change the whole look with one attribute: <code>&lt;html data-sky-theme="ocean"&gt;</code>. Click a card to use it in all previews.</p></div>
      <section className="ui-builder card">
        <div><h3><Icon name="palette" />Theme builder</h3>
          <div className="ui-bgrid">
            <label className="field"><span>Name</span><input value={b.name} onChange={(e) => setB({ ...b, name: e.target.value })} maxLength={24} /></label>
            <label className="field"><span>Primary</span><div className="row"><input type="color" value={hex(b.primary) ? b.primary : '#051329'} onChange={(e) => setB({ ...b, primary: e.target.value })} aria-label="Primary colour" /><input className="mono" value={b.primary} onChange={(e) => setB({ ...b, primary: e.target.value })} style={{ width: 100 }} /></div></label>
            <label className="field"><span>Accent</span><div className="row"><input type="color" value={hex(b.accent) ? b.accent : '#051329'} onChange={(e) => setB({ ...b, accent: e.target.value })} aria-label="Accent colour" /><input className="mono" value={b.accent} onChange={(e) => setB({ ...b, accent: e.target.value })} style={{ width: 100 }} /></div></label>
            <label className="field"><span>Corner radius: {b.radius}px</span><input type="range" min="0" max="28" value={b.radius} onChange={(e) => setB({ ...b, radius: +e.target.value })} /></label>
            <div className="field"><span>Mode</span><div className="seg"><button type="button" aria-pressed={!b.dark} onClick={() => setB({ ...b, dark: false })}><Icon name="sun" />Light</button><button type="button" aria-pressed={b.dark} onClick={() => setB({ ...b, dark: true })}><Icon name="moon" />Dark</button></div></div>
          </div>
          <div className="row" style={{ marginTop: 12 }}>
            <button className="btn btn-primary btn-sm" type="button" onClick={() => copy(css, 'Theme CSS')}><Icon name="copy" />Copy CSS</button>
            <button className="btn btn-sm" type="button" onClick={() => copy(tokens, 'Design tokens JSON')}><Icon name="braces" />Copy tokens (Figma)</button>
            <button className="btn btn-sm" type="button" onClick={() => { copy(`data-sky-theme="${nm}"`, 'Attribute'); }}>Copy attribute</button>
          </div>
          <CodeBlock code={css} lang="css" label="Theme CSS" />
        </div>
        <div className="ui-stage"><Frame html={demo} theme="navy" minH={330} title="Theme builder preview" /></div>
      </section>
      <div className="ui-theme-grid">
        {THEMES.map((t) => (
          <button key={t.id} type="button" className="ui-theme sky" data-sky-theme={t.id} aria-pressed={theme === t.id} onClick={() => { setTheme(t.id); copy('data-sky-theme="' + t.id + '"', 'Theme attribute'); }}>
            <span className="ui-theme-bar"><i style={{ background: 'var(--sky-primary)' }} /><i style={{ background: 'var(--sky-accent)' }} /><i style={{ background: 'var(--sky-surface-2)' }} /><i style={{ background: 'var(--sky-line-strong)' }} /></span>
            <span className="ui-theme-body"><span className="sky-btn sky-sm">Button</span><span className="sky-badge">Badge</span></span>
            <strong>{t.id}</strong>
          </button>))}
      </div>
    </div>
  );
}

/* ───── Playground ───── */
const STARTER = '<div class="sky-container sky-section sky-stack">\n  <h1>Hello, Skyee</h1>\n  <p class="sky-text-muted">Edit this HTML — the preview updates as you type.</p>\n  <div class="sky-row">\n    <button class="sky-btn"><i class="sky-icon sky-icon-rocket"></i> Launch</button>\n    <button class="sky-btn sky-outline" data-sky-toggle="toast" data-sky-message="It works!">Toast</button>\n  </div>\n</div>';
function Playground({ route }) {
  const [theme, setTheme] = useUiTheme(); const [dev, setDev] = useState('100%');
  const fromQ = useMemo(() => { const k = KIT.find((x) => x.id === route.query.c); const t = TEMPLATES.find((x) => x.id === route.query.t); return (k && k.html) || (t && t.html) || null; }, [route.query.c, route.query.t]);
  const [code, setCode] = useState(fromQ || store.get('ui-play', STARTER)); const [live, setLive] = useState(code);
  useEffect(() => { if (fromQ) { setCode(fromQ); setLive(fromQ); } }, [fromQ]);
  useEffect(() => { const t = setTimeout(() => { setLive(code); store.set('ui-play', code); }, 250); return () => clearTimeout(t); }, [code]);
  return (
    <div>
      <div className="ui-title"><h2>Playground</h2><p className="muted">Write Skyee HTML on the left, see it live on the right. Your work is saved on this device.</p></div>
      <div className="ui-toolbar">
        <label className="ui-sel"><Icon name="layout" /><select aria-label="Load example" value="" onChange={(e) => { const v = e.target.value; if (!v) return; const o = KIT.find((k) => k.id === v) || TEMPLATES.find((x) => 't:' + x.id === v); const h = o ? o.html : (TEMPLATES.find((x) => 't:' + x.id === v) || {}).html; if (h) setCode(h); }}>
          <option value="">Load example…</option>
          <optgroup label="Templates">{TEMPLATES.map((t) => <option key={t.id} value={'t:' + t.id}>{t.title}</option>)}</optgroup>
          <optgroup label="Components">{KIT.map((k) => <option key={k.id} value={k.id}>{k.title}</option>)}</optgroup></select></label>
        <ThemeSelect value={theme} onChange={setTheme} /><DeviceSeg value={dev} onChange={setDev} /><div className="grow" />
        <button className="btn btn-sm" type="button" onClick={() => setCode(STARTER)}><Icon name="refresh" />Reset</button>
        <button className="btn btn-sm" type="button" onClick={() => download('my-page.html', fullPage(code, theme), 'text/html')}><Icon name="download" />.html</button>
        <button className="btn btn-sm btn-primary" type="button" onClick={() => copy(fullPage(code, theme), 'Full page')}><Icon name="copy" />Copy full page</button>
      </div>
      <div className="ui-play">
        <textarea className="ui-editor" spellCheck="false" aria-label="HTML editor" value={code} onChange={(e) => setCode(e.target.value)} />
        <div className="ui-stage"><Frame html={live} theme={theme} width={dev} minH={420} maxH={900} pad={false} title="Live preview" /></div>
      </div>
    </div>
  );
}

/* ───── Get started ───── */
const TABLE = [['sky-btn', 'Button. Add sky-outline, sky-soft, sky-ghost, sky-sm, sky-lg, sky-square (icon-only), sky-block, sky-loading and a colour: sky-success, sky-danger…'], ['sky-card', 'Card with sky-card-body / sky-card-foot. sky-hover adds lift.'], ['sky-input · sky-select · sky-textarea', 'Form controls inside a sky-field with sky-label and sky-hint.'], ['sky-modal · sky-offcanvas', 'Overlays opened by data-sky-toggle="modal|offcanvas" data-sky-target="#id".'], ['sky-grid · sky-auto-grid · sky-stack · sky-row', 'Layout without writing CSS. Columns: sky-md-4, sky-sm-6 …'], ['sky-text-* · sky-bg-* · sky-p-* · sky-m-* · sky-gap-*', 'Utilities: colour, spacing, size, flex, position, animation.'], ['data-sky-theme', 'Put on <html> or any element to switch the 50 themes.']];
const API = [['Skyee.open(sel)', 'Open a modal or offcanvas.'], ['Skyee.close(sel)', 'Close it.'], ['Skyee.toast(text)', 'Show a toast.'], ['Skyee.setTheme(name)', 'Switch theme and remember it.'], ['Skyee.palette()', 'Toggle the command palette (also Ctrl/⌘ K).'], ['sky:open · sky:close', 'Events fired on the element.']];
function Start() {
  const b = uiBase();
  return (
    <div className="ui-start">
      <div className="ui-title"><h2>Get started</h2><p className="muted">Design a complete, responsive and interactive site using only Skyee classes — no custom CSS or JavaScript needed.</p></div>
      <div className="grid c3 ui-steps">
        <div className="card"><h3><span className="ui-n">1</span>Add the files</h3><p className="muted">One stylesheet, one script, plus icons.</p></div>
        <div className="card"><h3><span className="ui-n">2</span>Use the classes</h3><p className="muted">Copy any component from this app.</p></div>
        <div className="card"><h3><span className="ui-n">3</span>Pick a theme</h3><p className="muted">Set <code>data-sky-theme</code> and you are done.</p></div>
      </div>
      <h3 className="ui-h3">CDN (no install)</h3>
      <CodeBlock lang="html" label="CDN snippet" code={`<link rel="stylesheet" href="${iconCss()}">\n<link rel="stylesheet" href="${b}skyee.min.css">\n<script src="${b}skyee.min.js" defer></script>`} />
      <h3 className="ui-h3">npm</h3>
      <CodeBlock lang="bash" label="npm" code={`npm install ${CFG.uiNpm} ${CFG.npm}\n\n# in your app\nimport '${CFG.uiNpm}/skyee.min.css';\nimport '${CFG.uiNpm}/skyee.min.js';`} />
      <h3 className="ui-h3">Complete starter page</h3>
      <CodeBlock lang="html" label="Starter page" code={fullPage(STARTER, 'navy')} />
      <h3 className="ui-h3">Class cheat-sheet</h3>
      <table className="t"><thead><tr><th>Class</th><th>What it does</th></tr></thead><tbody>{TABLE.map((r) => <tr key={r[0]}><td><code>{r[0]}</code></td><td>{r[1]}</td></tr>)}</tbody></table>
      <h3 className="ui-h3">JavaScript API</h3>
      <table className="t"><thead><tr><th>Call</th><th>What it does</th></tr></thead><tbody>{API.map((r) => <tr key={r[0]}><td><code>{r[0]}</code></td><td>{r[1]}</td></tr>)}</tbody></table>
      <h3 className="ui-h3">Why Skyee</h3>
      <div className="grid c3">
        {[['layers', 'No !important', 'Built on CSS cascade layers — your own CSS always wins.'], ['zap', 'No build step', 'No Sass, PostCSS, jQuery or Popper. Add a link tag and go.'], ['shield', 'Accessible', 'Focus trap, ARIA roles, Escape to close, keyboard tabs, reduced motion.'], ['palette', '50 themes', 'Light and dark, plus a builder for your brand.'], ['globe', 'RTL ready', 'Logical properties and Malayalam-friendly fonts.'], ['sparkles', '1100+ icons', 'Skyee work in every button, input and menu.']].map((f) => <div className="card" key={f[1]}><h3><Icon name={f[0]} />{f[1]}</h3><p className="muted" style={{ margin: 0 }}>{f[2]}</p></div>)}
      </div>
      <div className="callout" style={{ marginTop: 18 }}><Icon name="info" /><p>Using an AI tool or Figma? Point it to <code>/llms.txt</code> and <code>/ui/tokens.json</code> on this site — they list every class and design token.</p></div>
    </div>
  );
}

/* ───── page ───── */
const TABS = [['components', 'Components', 'grid'], ['templates', 'Templates', 'layout'], ['themes', 'Themes', 'palette'], ['playground', 'Playground', 'code'], ['start', 'Get started', 'rocket']];
export default function UI({ route }) {
  useEffect(() => {
    if (!document.getElementById('skyee-css')) { const l = document.createElement('link'); l.id = 'skyee-css'; l.rel = 'stylesheet'; l.href = UI_CSS; document.head.appendChild(l); }
  }, []);
  const p0 = route.parts[0]; const p1 = route.parts[1];
  const tab = ['templates', 'themes', 'playground', 'start'].includes(p0) ? p0 : 'components';
  useEffect(() => { document.title = 'Skyee — free open-source CSS library · ' + CFG.name; }, []);
  return (
    <div className="ui-app">
      <div className="page-head"><h1>Skyee</h1><p>The free, open-source CSS library — 50 themes, {KIT.length} components, {TEMPLATES.length} page templates and {'1100+'} icons. Build complete responsive designs without writing CSS or JavaScript.</p></div>
      <nav className="ui-tabs" aria-label="Skyee sections">{TABS.map((t) => <a key={t[0]} href={'#/ui' + (t[0] === 'components' ? '' : '/' + t[0])} aria-current={tab === t[0] ? 'page' : undefined}><Icon name={t[2]} />{t[1]}</a>)}</nav>
      {tab === 'components' ? <Gallery id={p0} /> : null}
      {tab === 'templates' ? <Templates tid={p1} /> : null}
      {tab === 'themes' ? <Themes /> : null}
      {tab === 'playground' ? <Playground route={route} /> : null}
      {tab === 'start' ? <Start /> : null}
    </div>
  );
}
