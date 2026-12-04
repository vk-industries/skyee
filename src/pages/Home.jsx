import { useMemo, useState } from 'react';
import { CFG } from '../config.js';
import { SkyeeIcons } from '../lib/skyee-icons.js';
import { cdn } from '../lib/code.js';
import { useIcons } from '../lib/custom.js';
import { install, useCanInstall } from '../lib/install.jsx';
import Icon from '../components/Icon.jsx';
import CodeBlock from '../components/CodeBlock.jsx';
import Tabs from '../components/Tabs.jsx';
import CommunityBand from '../components/CommunityBand.jsx';

const FEATURES = [
  ['grid', 'One consistent grid', 'Every icon is drawn on a 24 × 24 grid with a 2 px round stroke, so mixed sets never look messy.'],
  ['code', 'One tag to use it', 'Write <i class="sky-icon sky-icon-home"></i>. Size and colour come from normal CSS: font-size and color.'],
  ['palette', 'CSS-stylable', 'Icons inherit currentColor. Theme them, animate them, recolour them on hover — no extra files.'],
  ['bezier', 'Creation Studio', 'Draw, import and edit SVG icons in the browser. Export SVG, PNG and CSS, or save to “My icons”.'],
  ['globe', 'Works everywhere', 'Plain HTML, CDN, React, Vue, Angular, Svelte, Next.js and a <sky-icon> web component.'],
  ['download', 'Installable & offline', 'Install it like an app on phone, tablet and desktop. It keeps working without internet.'],
  ['shield', 'No backend, no tracking', 'Static files only: no server, no database, no cloud account, no cookies. Your icons stay on your device.'],
  ['sun', 'Light & dark', 'Built-in light and dark themes and font choices. Everything follows the system setting.'],
];
const WHERE = [
  ['cursor', 'Buttons & links'], ['menu', 'Navigation bars'], ['layout', 'Dashboards'], ['search', 'Search & filters'],
  ['mail', 'Forms & inputs'], ['bell', 'Alerts & toasts'], ['inbox-fallback', 'Empty states'], ['list', 'Tables & lists'],
  ['smartphone', 'Mobile tab bars'], ['sliders', 'Toolbars & settings'], ['tag', 'Badges & labels'], ['chevron-right', 'Breadcrumbs'],
  ['cart', 'Shops & checkout'], ['users', 'Profiles & teams'], ['play', 'Media players'], ['bar-chart', 'Charts & reports'],
];
const FRAMEWORKS = {
  'HTML / CDN': ['html', '<link rel="stylesheet" href="{CSS}">\n\n<button class="btn">\n  <i class="sky-icon sky-icon-download"></i> Download\n</button>'],
  React: ['jsx', "import 'skyee-icons/dist/skyee-icons.min.css';\n\nexport const Save = () => (\n  <button>\n    <i className=\"sky-icon sky-icon-save\" aria-hidden=\"true\" /> Save\n  </button>\n);"],
  Vue: ['vue', "<script setup>\nimport 'skyee-icons/dist/skyee-icons.min.css';\n</script>\n\n<template>\n  <button><i class=\"sky-icon sky-icon-save\" aria-hidden=\"true\"></i> Save</button>\n</template>"],
  Angular: ['ts', "/* angular.json → \"styles\": [\"node_modules/skyee-icons/dist/skyee-icons.min.css\"] */\n\n<button>\n  <i class=\"sky-icon sky-icon-save\" aria-hidden=\"true\"></i> Save\n</button>"],
  Svelte: ['svelte', "<script>\n  import 'skyee-icons/dist/skyee-icons.min.css';\n</script>\n\n<button><i class=\"sky-icon sky-icon-save\" aria-hidden=\"true\"></i> Save</button>"],
  'Web component': ['html', '<script src="{JS}"></script>\n\n<sky-icon name="rocket" size="32" stroke="1.5" color="#051329"></sky-icon>'],
};

function TryIt() {
  const list = useIcons();
  const [st, setSt] = useState({ name: 'rocket', size: 72, stroke: 2, color: '' });
  const set = (p) => setSt((s) => ({ ...s, ...p }));
  const ok = SkyeeIcons.has(st.name);
  const svg = ok ? SkyeeIcons.svg(st.name, { size: st.size, stroke: st.stroke, color: st.color || 'currentColor', title: st.name }) : '';
  const style = `font-size:${st.size}px${st.color ? ';color:' + st.color : ''}`;
  const range = (key, min, max, step) => <input type="range" min={min} max={max} step={step} value={st[key]} aria-label={key} onChange={(e) => set({ [key]: +e.target.value })} />;
  return (
    <div className="card try">
      <div>
        <div className="try-stage" id="try-stage">{ok ? <span dangerouslySetInnerHTML={{ __html: svg }} /> : <span className="muted">No icon named “{st.name}”</span>}</div>
        <div style={{ marginTop: 12 }}>{ok ? <CodeBlock code={`<i class="sky-icon sky-icon-${st.name}" style="${style}"></i>`} lang="html" label="class snippet" /> : null}</div>
      </div>
      <div className="grid" style={{ alignContent: 'start' }}>
        <div className="ctrl-row"><span>Icon</span><div className="row">
          <div className="grow"><input type="text" list="try-names" value={st.name} aria-label="Icon name" aria-invalid={!ok} spellCheck="false" autoComplete="off" onChange={(e) => set({ name: e.target.value.trim().toLowerCase() })} /></div>
          <button className="btn btn-sm" type="button" onClick={() => set({ name: list[Math.floor(Math.random() * list.length)].name })}><Icon name="refresh" />Random</button></div></div>
        <div className="ctrl-row"><span>Size</span>{range('size', 16, 120, 2)}</div>
        <div className="ctrl-row"><span>Stroke</span>{range('stroke', 0.5, 3, 0.25)}</div>
        <div className="ctrl-row"><span>Colour</span><div className="row">
          <input type="color" value={st.color || '#051329'} aria-label="Colour" onChange={(e) => set({ color: e.target.value })} />
          <button className="btn btn-sm btn-ghost" type="button" onClick={() => set({ color: '' })}>Reset colour</button></div></div>
        <p className="muted" style={{ margin: 0, fontSize: '.84rem' }}>Stroke width is adjustable with inline SVG and &lt;sky-icon&gt;. The class-based &lt;i&gt; version uses the standard 2 px stroke.</p>
        <datalist id="try-names">{list.map((i) => <option key={i.name} value={i.name} />)}</datalist>
      </div>
    </div>
  );
}

export default function Home() {
  const list = useIcons(); const can = useCanInstall();
  const cats = useMemo(() => { const c = {}; list.forEach((i) => { c[i.category] = (c[i.category] || 0) + 1; }); return c; }, [list]);
  const heroIcons = ['home', 'search', 'heart', 'bell', 'bezier', 'palette', 'code', 'rocket', 'sparkles', 'layers', 'zap', 'globe'];
  return (
    <div>
      <section className="hero">
        <div className="hero-art" aria-hidden="true">{heroIcons.map((n) => <span key={n}><Icon name={n} /></span>)}</div>
        <span className="pill"><Icon name="sparkles" />v{CFG.version} · Open source · MIT</span>
        <h1>The comprehensive open-source ecosystem for <span className="grad">CSS &amp; icons</span>.</h1>
        <p className="lead">One CSS library, {list.length} icons and a design studio. 50 themes, 100+ components and 1000+ utilities — build complete, responsive pages without writing custom CSS or JavaScript. Free, offline-ready and installable on every device.</p>
        <div className="row" style={{ marginTop: 22 }}>
          <a className="btn btn-primary btn-lg btn-shine" href="#/docs"><Icon name="rocket" />Get started</a>
          <a className="btn btn-ghost btn-lg" href="#/icons"><Icon name="grid" />Browse icons</a>
          <a className="btn btn-ghost btn-lg" href="#/studio"><Icon name="bezier" />Open Studio</a>
          <button className={`btn btn-ghost btn-lg${can ? '' : ' hide'}`} data-install="1" type="button" onClick={install}><Icon name="download" />Install app</button>
        </div>
      </section>

      <div className="grid c4 section" style={{ marginTop: 16 }}>
        {[[list.length, 'Icons'], ['100+', 'Components'], ['50', 'Themes'], ['20 KB', 'CSS, gzipped']].map((s) => <div className="card stat" key={s[1]}><b>{s[0]}</b><span>{s[1]}</span></div>)}
      </div>

      <section className="section"><h2>Start in 30 seconds</h2><p className="lead">Two lines in your page. No build step, no account.</p>
        <CodeBlock lang="html" label="Skyee quick start" code={'<link rel="stylesheet" href="' + cdn('skyee-icons.min.css') + '">\n<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/' + CFG.uiNpm + '@' + CFG.version + '/skyee.min.css">\n\n<button class="sky-btn sky-lg"><i class="sky-icon sky-icon-rocket"></i> Hello Skyee</button>'} />
        <div className="row" style={{ marginTop: 10 }}><a className="btn" href="#/docs/getting-started/install">Install guide</a><a className="btn" href="#/ui">Browse components</a><a className="btn" href="#/ui/templates">Page templates</a></div></section>

      <section className="section"><h2>Why developers switch</h2>
        <div className="grid c3">{[['layers', 'No !important wars', 'CSS cascade layers: your CSS always wins over the library.'], ['sun', 'Dark mode built in', '50 themes, each with a dark twin. One attribute switches them.'], ['shield', 'Accessible by default', 'Focus traps, ARIA, keyboard support and reduced-motion respect.'], ['zap', 'Small and fast', 'About 20 KB of CSS and 5 KB of JS after gzip. No framework needed.'], ['palette', 'Figma-ready tokens', 'Download design tokens so designers and developers share values.'], ['users', 'Free forever', 'Open source under MIT. Built and owned by the community.']].map((f) => <div className="card feature" key={f[1]}><div className="ico"><Icon name={f[0]} /></div><h3>{f[1]}</h3><p>{f[2]}</p></div>)}</div></section>

      <section className="section"><h1 style={{ fontSize: '1.7rem' }}>Try the icons live</h1><p className="lead">Pick any icon, change its size, stroke and colour, and copy the code.</p><TryIt /></section>

      <section className="section"><h2>Everything you need</h2><p className="lead">A complete icon system — not just a folder of SVG files.</p>
        <div className="grid c4">{FEATURES.map((f) => <div className="card feature" key={f[1]}><div className="ico"><Icon name={f[0]} /></div><h3>{f[1]}</h3><p>{f[2]}</p></div>)}</div></section>

      <section className="section"><h2>Where to use icons</h2><p className="lead">Icons make interfaces faster to scan. These are the places Skyee is designed for:</p>
        <div className="where">{WHERE.map((w) => <div key={w[1]}><Icon name={SkyeeIcons.has(w[0]) ? w[0] : 'folder'} />{w[1]}</div>)}</div></section>

      <section className="section"><h2>Use it in any framework</h2><p className="lead">Plain CSS classes and a web component: nothing to configure.</p>
        <Tabs items={Object.keys(FRAMEWORKS).map((k) => { const f = FRAMEWORKS[k]; return { label: k, content: <CodeBlock code={f[1].replace('{CSS}', cdn('skyee-icons.min.css')).replace('{JS}', cdn('skyee-icons.min.js'))} lang={f[0]} label={k + ' snippet'} /> }; })} />
        <p style={{ marginTop: 8 }}><a href="#/docs">Read the full documentation →</a></p></section>

      <section className="section"><h2>Browse by category</h2>
        <div className="chips" style={{ marginTop: 12 }}>{Object.keys(cats).map((c) => <a key={c} className="chip" href={`#/icons?cat=${c}`} style={{ textTransform: 'capitalize' }}>{c}<small>{cats[c]}</small></a>)}</div></section>

      <div className="section"><CommunityBand /></div>
      <section className="section"><div className="card" style={{ background: 'var(--accent-soft)', borderColor: 'var(--accent-line)' }}>
        <div className="row between"><div className="grow"><h2 style={{ marginBottom: 4 }}>Missing an icon? Make it.</h2><p className="muted" style={{ margin: 0 }}>Use the Creation Studio to draw an icon, then use it instantly as sky-icon-your-name — or send it to the community.</p></div>
          <a className="btn btn-primary btn-lg" href="#/studio?new=1"><Icon name="plus" />Create an icon</a></div></div></section>
    </div>
  );
}
