/* Skyee component gallery: browse as live thumbnails, open one to test it (theme, device, background, accent, radius),
   and add components to "My page" to compose, preview and export a full page. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { KIT, CATS } from '../lib/ui-kit.js';
import { Frame, ThemeSelect, useUiTheme, DeviceSeg, srcDoc, fullPage } from '../lib/frame.jsx';
import { store } from '../lib/store.js';
import { copy, download } from '../lib/files.js';
import Icon from '../components/Icon.jsx';
import CodeBlock from '../components/CodeBlock.jsx';

const classesOf = (html) => Array.from(new Set(html.match(/\bsky-[a-z0-9-]+/g) || [])).sort();
const BGS = [['page', 'Page', 'sun'], ['dark', 'Dark', 'moon'], ['grid', 'Grid', 'grid']];
const bgCss = (bg) => (bg === 'dark' ? 'html{background:#0b1220}body.sky{background:#0b1220;color:#e8edf8}' : bg === 'grid' ? 'html{background:#fff linear-gradient(#e6eaf2 1px,transparent 1px) 0 0/16px 16px,linear-gradient(90deg,#e6eaf2 1px,transparent 1px) 0 0/16px 16px}body.sky{background:transparent}' : '');
const VW = 640;   // thumbnails render a 640px-wide page, scaled down to the card
const OVERLAY = (k) => k.cat === 'Overlays' || /navbar|dropdown|palette|modal/.test(k.id);

/* ── selection ("My page") ── */
function useBasket() {
  const [ids, setIds] = useState(() => { const v = store.get('ui-basket', []); return Array.isArray(v) ? v.filter((i) => KIT.some((k) => k.id === i)) : []; });
  const save = (v) => { setIds(v); store.set('ui-basket', v); };
  return { ids, has: (i) => ids.includes(i), toggle: (i) => save(ids.includes(i) ? ids.filter((x) => x !== i) : [...ids, i]), set: save, clear: () => save([]) };
}
const inkFor = (hex) => { const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return (0.299 * r + 0.587 * g + 0.114 * b) > 160 ? '#0b1220' : '#ffffff'; };
export const custCss = (c) => {
  const o = [];
  if (c.accent) o.push('--sky-primary:' + c.accent, '--sky-accent:' + c.accent, '--sky-primary-ink:' + inkFor(c.accent));
  if (c.radius != null) o.push('--sky-radius:' + c.radius + 'px', '--sky-radius-sm:' + Math.max(2, Math.round(c.radius * 0.66)) + 'px');
  return o.length ? ':root{' + o.join(';') + '}' : '';
};

/* ── live thumbnail: mounts its iframe only when scrolled into view, scales a 760px-wide page down to the card ── */
function Thumb({ k, theme, bg }) {
  const box = useRef(null); const [on, setOn] = useState(false); const [sc, setSc] = useState(0.4);
  useEffect(() => {
    const el = box.current; if (!el) return undefined;
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { setOn(true); io.disconnect(); } }, { rootMargin: '300px' }); io.observe(el);
    const ro = new ResizeObserver(() => setSc(el.clientWidth / VW)); ro.observe(el); setSc(el.clientWidth / VW);
    return () => { io.disconnect(); ro.disconnect(); };
  }, []);
  const doc = useMemo(() => (on ? srcDoc('<div style="min-height:' + Math.round(210 / sc) + 'px;display:flex;align-items:center;justify-content:center"><div style="width:100%">' + k.html + '</div></div>', theme, { pad: true, css: bgCss(bg) + 'html,body{overflow:hidden}', open: OVERLAY(k) && /sky-modal|sky-offcanvas/.test(k.html) }) : ''), [on, k, theme, bg, Math.round(210 / sc)]);
  return (
    <div className={'gx-thumb gx-bg-' + bg} ref={box} aria-hidden="true">
      {on ? <iframe title={k.title} tabIndex={-1} srcDoc={doc} style={{ width: VW, height: Math.round(210 / sc), transform: 'scale(' + sc + ')' }} sandbox="allow-scripts" /> : null}
    </div>
  );
}

function Grid({ theme, bg, basket }) {
  const [cat, setCat] = useState(store.get('ui-cat', 'All')); const [q, setQ] = useState('');
  useEffect(() => { store.set('ui-cat', cat); }, [cat]);
  const s = q.trim().toLowerCase();
  const list = KIT.filter((k) => (cat === 'All' || k.cat === cat) && (!s || (k.title + ' ' + k.tags + ' ' + k.desc + ' ' + k.cat).toLowerCase().includes(s)));
  return (
    <>
      <div className="gx-filter">
        <label className="gx-search"><Icon name="search" /><span className="sr-only">Search components</span><input type="search" placeholder={`Search ${KIT.length} components…`} value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <div className="gx-chips" role="tablist" aria-label="Categories">
          {['All', ...CATS].map((c) => <button key={c} type="button" role="tab" aria-selected={cat === c} onClick={() => setCat(c)}>{c}<small>{c === 'All' ? KIT.length : KIT.filter((k) => k.cat === c).length}</small></button>)}
        </div>
      </div>
      <p className="gx-count" aria-live="polite">{list.length} component{list.length === 1 ? '' : 's'}{s ? ` for “${q}”` : ''} · click one to test it, use <b>+</b> to add it to your page</p>
      <div className="gx-grid">
        {list.map((k) => (
          <article className={'gx-card' + (basket.has(k.id) ? ' on' : '')} key={k.id}>
            <a className="gx-open" href={'#/ui/' + k.id} aria-label={'Open ' + k.title}><Thumb k={k} theme={theme} bg={bg} /></a>
            <div className="gx-info">
              <div className="gx-meta"><h3><a href={'#/ui/' + k.id}>{k.title}</a></h3><span>{k.cat}</span></div>
              <button type="button" className="gx-add" aria-pressed={basket.has(k.id)} title={basket.has(k.id) ? 'Remove from my page' : 'Add to my page'} onClick={() => basket.toggle(k.id)}><Icon name={basket.has(k.id) ? 'check' : 'plus'} /><span className="sr-only">{basket.has(k.id) ? 'Remove from my page' : 'Add to my page'}</span></button>
            </div>
          </article>))}
        {!list.length ? <p className="muted gx-none">No component matches. Try another word, like “form”, “menu” or “pricing”.</p> : null}
      </div>
    </>
  );
}

/* ── one component, ready to test ── */
function Detail({ item, theme, setTheme, bg, setBg, basket }) {
  const [dev, setDev] = useState('100%'); const [cust, setCust] = useState({}); const [tab, setTab] = useState('html');
  const [full, setFull] = useState(false); const stage = useRef(null);
  useEffect(() => { setCust({}); setTab('html'); }, [item.id]);
  const idx = KIT.indexOf(item); const css = custCss(cust); const cls = useMemo(() => classesOf(item.html), [item]);
  const overlay = OVERLAY(item);
  const out = css ? '<style>\n' + css.replace(/;/g, ';\n  ').replace('{', '{\n  ').replace(/\n {2}\}$/, '\n}') + '\n</style>\n' + item.html : item.html;
  useEffect(() => { const f = () => setFull(document.fullscreenElement === stage.current); document.addEventListener('fullscreenchange', f); return () => document.removeEventListener('fullscreenchange', f); }, []);
  const toggleFull = () => { const el = stage.current; if (!el) return; if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen(); };
  const set = (o) => setCust({ ...cust, ...o });
  return (
    <div className="gx-detail">
      <div className="gx-crumb"><a href="#/ui"><Icon name="arrow-left" />All components</a><span>{item.cat}</span></div>
      <div className="gx-head"><div><h2>{item.title}</h2><p className="muted">{item.desc}</p></div>
        <div className="gx-actions">
          <button type="button" className={'btn' + (basket.has(item.id) ? ' btn-primary' : '')} aria-pressed={basket.has(item.id)} onClick={() => basket.toggle(item.id)}><Icon name={basket.has(item.id) ? 'check' : 'plus'} />{basket.has(item.id) ? 'In my page' : 'Add to my page'}</button>
          <button type="button" className="btn btn-primary" onClick={() => copy(out, item.title + ' HTML')}><Icon name="copy" />Copy HTML</button>
        </div></div>
      <div className="gx-work">
        <div className="gx-stagewrap" ref={stage}>
          <div className="gx-bar">
            <DeviceSeg value={dev} onChange={setDev} />
            <div className="seg" role="group" aria-label="Preview background">{BGS.map((b) => <button key={b[0]} type="button" aria-pressed={bg === b[0]} onClick={() => setBg(b[0])}><Icon name={b[2]} /><span className="ui-hide-sm">{b[1]}</span></button>)}</div>
            <div className="grow" />
            <button type="button" className="btn btn-sm btn-ghost" onClick={toggleFull}><Icon name="maximize" />{full ? 'Exit' : 'Full screen'}</button>
          </div>
          <div className={'gx-stage gx-bg-' + bg}><Frame html={item.html} theme={theme} width={dev} minH={overlay ? 380 : 160} maxH={full ? 2000 : 760} css={css + bgCss(bg)} title={item.title + ' preview'} /></div>
        </div>
        <aside className="gx-panel" aria-label="Customize">
          <h3><Icon name="sliders" />Customize</h3>
          <div className="gx-field"><span>Theme</span><ThemeSelect value={theme} onChange={setTheme} /></div>
          <label className="gx-field"><span>Accent colour</span><span className="gx-color"><input type="color" value={cust.accent || '#2f5bff'} onChange={(e) => set({ accent: e.target.value })} aria-label="Accent colour" /><code>{cust.accent || 'theme default'}</code></span></label>
          <label className="gx-field"><span>Corner radius <b>{cust.radius == null ? 'default' : cust.radius + 'px'}</b></span><input type="range" min="0" max="28" value={cust.radius == null ? 10 : cust.radius} onChange={(e) => set({ radius: +e.target.value })} /></label>
          <button type="button" className="btn btn-sm btn-ghost" onClick={() => setCust({})} disabled={!css}>Reset</button>
          <p className="muted gx-note">Everything here is real Skyee: the preview is interactive — click, type and resize it. Your accent and radius are added to the copied HTML as a small style block.</p>
        </aside>
      </div>
      <div className="gx-code">
        <div className="gx-tabs" role="tablist">{[['html', 'HTML'], ['classes', 'Classes (' + cls.length + ')'], ['page', 'Full page']].map((t) => <button key={t[0]} role="tab" type="button" aria-selected={tab === t[0]} onClick={() => setTab(t[0])}>{t[1]}</button>)}</div>
        {tab === 'html' ? <CodeBlock code={out} lang="html" label={item.title + ' HTML'} /> : null}
        {tab === 'classes' ? <div className="row">{cls.map((c) => <button key={c} className="chip mono" type="button" onClick={() => copy(c, c)}>{c}</button>)}</div> : null}
        {tab === 'page' ? <CodeBlock code={fullPage(out, theme)} lang="html" label="Full page" /> : null}
      </div>
      <div className="ui-pn">
        {KIT[idx - 1] ? <a className="btn btn-ghost" href={'#/ui/' + KIT[idx - 1].id}><Icon name="chevron-left" />{KIT[idx - 1].title}</a> : <span />}
        {KIT[idx + 1] ? <a className="btn btn-ghost" href={'#/ui/' + KIT[idx + 1].id}>{KIT[idx + 1].title}<Icon name="chevron-right" /></a> : null}
      </div>
    </div>
  );
}

/* ── My page: the components you picked, in order ── */
function MyPage({ theme, setTheme, bg, basket }) {
  const [dev, setDev] = useState('100%');
  const items = basket.ids.map((i) => KIT.find((k) => k.id === i)).filter(Boolean);
  const body = items.map((k) => '<!-- ' + k.title + ' -->\n' + k.html).join('\n\n');
  const move = (i, d) => { const a = basket.ids.slice(); const j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; basket.set(a); };
  return (
    <div className="gx-detail">
      <div className="gx-crumb"><a href="#/ui"><Icon name="arrow-left" />All components</a><span>My page</span></div>
      <div className="gx-head"><div><h2>My page</h2><p className="muted">Pick components with <b>+</b>, put them in order, test the whole page, then copy or download it.</p></div>
        <div className="gx-actions">
          <button type="button" className="btn" disabled={!items.length} onClick={() => { store.set('ui-play', body); location.hash = '#/ui/playground'; }}><Icon name="edit" />Edit in playground</button>
          <button type="button" className="btn" disabled={!items.length} onClick={() => download('my-page.html', fullPage(body, theme), 'text/html')}><Icon name="download" />Download .html</button>
          <button type="button" className="btn btn-primary" disabled={!items.length} onClick={() => copy(fullPage(body, theme), 'Full page')}><Icon name="copy" />Copy full page</button>
        </div></div>
      {!items.length ? <div className="gx-empty"><Icon name="layout" /><h3>Nothing here yet</h3><p className="muted">Go to the gallery and press <b>+</b> on the components you like.</p><a className="btn btn-primary" href="#/ui">Browse components</a></div> : (
        <div className="gx-work">
          <div className="gx-stagewrap">
            <div className="gx-bar"><DeviceSeg value={dev} onChange={setDev} /><div className="grow" /><ThemeSelect value={theme} onChange={setTheme} /></div>
            <div className={'gx-stage gx-bg-' + bg}><Frame html={body} theme={theme} width={dev} minH={400} maxH={1400} css={bgCss(bg)} title="My page preview" /></div>
          </div>
          <aside className="gx-panel" aria-label="Order">
            <h3><Icon name="list" />Order ({items.length})</h3>
            <ol className="gx-order">{items.map((k, i) => (
              <li key={k.id}><span>{k.title}</span>
                <button type="button" aria-label={'Move ' + k.title + ' up'} onClick={() => move(i, -1)} disabled={i === 0}><Icon name="chevron-up" /></button>
                <button type="button" aria-label={'Move ' + k.title + ' down'} onClick={() => move(i, 1)} disabled={i === items.length - 1}><Icon name="chevron-down" /></button>
                <button type="button" aria-label={'Remove ' + k.title} onClick={() => basket.toggle(k.id)}><Icon name="x" /></button></li>))}</ol>
            <button type="button" className="btn btn-sm btn-ghost" onClick={basket.clear}>Clear all</button>
          </aside>
        </div>)}
    </div>
  );
}

export default function Gallery({ id }) {
  const [theme, setTheme] = useUiTheme(); const [bg, setBg] = useState(store.get('ui-bg', 'page')); const basket = useBasket();
  useEffect(() => { store.set('ui-bg', bg); }, [bg]);
  const item = KIT.find((k) => k.id === id);
  if (id === 'mypage') return <MyPage theme={theme} setTheme={setTheme} bg={bg} basket={basket} />;
  if (item) return <Detail item={item} theme={theme} setTheme={setTheme} bg={bg} setBg={setBg} basket={basket} />;
  return (
    <div className="gx">
      <div className="gx-top">
        <div><h2>Components</h2><p className="muted">{KIT.length} ready-made, responsive, accessible components. Every thumbnail is live.</p></div>
        <div className="gx-tools"><ThemeSelect value={theme} onChange={setTheme} />
          <div className="seg" role="group" aria-label="Thumbnail background">{BGS.map((b) => <button key={b[0]} type="button" aria-pressed={bg === b[0]} onClick={() => setBg(b[0])}><Icon name={b[2]} /><span className="ui-hide-sm">{b[1]}</span></button>)}</div></div>
      </div>
      <Grid theme={theme} bg={bg} basket={basket} />
      <a className={'gx-dock' + (basket.ids.length ? ' show' : '')} href="#/ui/mypage"><Icon name="layout" /><span><b>{basket.ids.length}</b> selected</span><span className="gx-dock-go">View my page<Icon name="chevron-right" /></span></a>
    </div>
  );
}
