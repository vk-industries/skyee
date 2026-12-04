/* Skyee documentation site: Getting started · Guides · Customize · Layout · Content · Forms · Components · Helpers · Utilities (+ Icons).
   Content lives in src/lib/skyee-docs.js (text pages) and src/lib/ui-kit.js (components) — this file only renders it. */
import { useEffect, useMemo, useState } from 'react';
import { CFG } from '../config.js';
import { DOCS } from '../lib/skyee-docs.js';
import { KIT, CATS } from '../lib/ui-kit.js';
import Icon from '../components/Icon.jsx';
import CodeBlock from '../components/CodeBlock.jsx';
import IconsDocs from './Docs.jsx';
import { Frame, ThemeSelect, useUiTheme, uiBase } from './UI.jsx';

/* Components section: one page per category, built from the catalogue */
const catId = (c) => c.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const COMPONENTS = {
  id: 'components', title: 'Components', ic: 'grid',
  pages: CATS.map((c) => ({
    id: catId(c), title: c,
    intro: `${KIT.filter((k) => k.cat === c).length} ready-made ${c.toLowerCase()} components. Copy the HTML — nothing else is needed.`,
    blocks: KIT.filter((k) => k.cat === c).flatMap((k) => [{ t: 'h', x: k.title }, { t: 'p', x: k.desc }, { t: 'demo', html: k.html, minH: 90 }]),
  })),
};
const ICONS_SEC = { id: 'icons', title: 'Icons', ic: 'grid', pages: [{ id: 'reference', title: 'Icon docs', intro: '', icons: true }] };
const ORDER = ['getting-started', 'guides', 'customize', 'layout', 'content', 'forms', 'components', 'helpers', 'utilities', 'icons'];
const SECTIONS = ORDER.map((id) => (id === 'components' ? COMPONENTS : id === 'icons' ? ICONS_SEC : DOCS.find((s) => s.id === id)));
const ALL = SECTIONS.flatMap((s) => s.pages.map((pg) => ({ ...pg, sec: s.id, secTitle: s.title })));
const fill = (t) => String(t).replace(/\{CDN\}/g, uiBase()).replace(/\{ICONS\}/g, CFG.cdnBase);
const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function Blocks({ blocks, theme }) {
  return blocks.map((b, i) => {
    if (b.t === 'h') return <h2 key={i} id={slug(b.x)} className="sd-h">{b.x}</h2>;
    if (b.t === 'p') return <p key={i}>{fill(b.x)}</p>;
    if (b.t === 'code') return <CodeBlock key={i} code={fill(b.x)} lang={b.lang} label={b.lang + ' code'} />;
    if (b.t === 'note') return <div key={i} className="callout"><Icon name="info" /><p>{fill(b.x)}</p></div>;
    if (b.t === 'table') return (
      <div key={i} className="sd-table"><table className="t"><thead><tr>{b.head.map((x) => <th key={x}>{x}</th>)}</tr></thead>
        <tbody>{b.rows.map((r, j) => <tr key={j}>{r.map((c, k) => <td key={k}>{k === 0 ? <code>{fill(c)}</code> : fill(c)}</td>)}</tr>)}</tbody></table></div>
    );
    if (b.t === 'demo') return (
      <div key={i} className="sd-demo">
        <Frame html={b.html} theme={theme} minH={b.minH || 90} title="Live example" vw={/sky-(md|sm|lg)-|sky-sidebar-layout|sky-grid\b/.test(b.html) ? 1024 : 0} />
        <details><summary><Icon name="code" /> View code</summary><CodeBlock code={b.html} lang="html" label="HTML" /></details>
      </div>
    );
    return null;
  });
}

export default function SkyeeDocs({ route }) {
  const [theme, setTheme] = useUiTheme(); const [q, setQ] = useState(''); const [nav, setNav] = useState(false);
  const secId = route.parts[0] || 'getting-started';
  const sec = SECTIONS.find((s) => s.id === secId) || SECTIONS[0];
  const page = sec.pages.find((pg) => pg.id === route.parts[1]) || sec.pages[0];
  const idx = ALL.findIndex((x) => x.sec === sec.id && x.id === page.id);
  const prev = ALL[idx - 1], next = ALL[idx + 1];
  const heads = useMemo(() => (page.blocks || []).filter((b) => b.t === 'h'), [page]);
  useEffect(() => { document.title = page.title + ' · Skyee docs · ' + CFG.name; setNav(false); window.scrollTo(0, 0); }, [page.id, sec.id, page.title]);
  useEffect(() => {
    if (!document.getElementById('skyee-css')) { const l = document.createElement('link'); l.id = 'skyee-css'; l.rel = 'stylesheet'; l.href = '/ui/skyee.css'; document.head.appendChild(l); }
  }, []);
  const hits = q.trim() ? ALL.filter((x) => (x.title + ' ' + x.secTitle + ' ' + (x.intro || '')).toLowerCase().includes(q.trim().toLowerCase())) : null;
  const href = (s, pg) => '#/docs/' + s + '/' + pg;

  return (
    <div className="sd">
      <button className="btn sd-menu" type="button" aria-expanded={nav} onClick={() => setNav(!nav)}><Icon name="menu" />Docs menu · {sec.title}</button>
      <aside className={'sd-side' + (nav ? ' open' : '')} aria-label="Documentation navigation">
        <label className="sd-search"><Icon name="search" /><span className="sr-only">Search docs</span><input type="search" placeholder="Search docs" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        {hits ? (
          <div className="sd-group"><h3>{hits.length} result{hits.length === 1 ? '' : 's'}</h3>
            {hits.map((x) => <a key={x.sec + x.id} href={href(x.sec, x.id)} onClick={() => setQ('')}>{x.title}<small>{x.secTitle}</small></a>)}</div>
        ) : SECTIONS.map((s) => (
          <div className="sd-group" key={s.id}>
            <h3><Icon name={s.ic} />{s.title}</h3>
            {s.pages.map((pg) => <a key={pg.id} href={href(s.id, pg.id)} aria-current={s.id === sec.id && pg.id === page.id ? 'page' : undefined}>{pg.title}</a>)}
          </div>
        ))}
      </aside>
      <article className="sd-main">
        {page.icons ? <IconsDocs route={{ ...route, parts: route.parts.slice(2) }} /> : (
          <>
            <p className="sd-crumb"><a href="#/docs">Docs</a> <Icon name="chevron-right" /> {sec.title}</p>
            <div className="sd-head"><h1>{page.title}</h1><ThemeSelect value={theme} onChange={setTheme} /></div>
            {page.intro ? <p className="sd-intro">{page.intro}</p> : null}
            <Blocks blocks={page.blocks} theme={theme} />
          </>
        )}
        <nav className="sd-pn" aria-label="Previous and next page">
          {prev ? <a href={href(prev.sec, prev.id)}><small>Previous</small>{prev.title}</a> : <span />}
          {next ? <a href={href(next.sec, next.id)} className="sd-next"><small>Next</small>{next.title}</a> : <span />}
        </nav>
      </article>
      <aside className="sd-toc" aria-label="On this page">
        {heads.length > 1 ? <><h3>On this page</h3>{heads.map((b) => <a key={b.x} href={'#/docs/' + sec.id + '/' + page.id} onClick={(e) => { e.preventDefault(); const el = document.getElementById(slug(b.x)); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}>{b.x}</a>)}</> : null}
      </aside>
    </div>
  );
}
