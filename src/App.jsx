/* App shell: sidebar, top bar, bottom nav, popovers, command palette, banners, router outlet. */
import { Component, Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { CFG } from './config.js';
import { SkyeeIcons } from './lib/skyee-icons.js';
import { store } from './lib/store.js';
import { useRoute } from './lib/router.js';
import { setSetting, useSettings } from './lib/settings.js';
import { notifs, useNotifs } from './lib/notifs.js';
import { useIcons } from './lib/custom.js';
import { install, useCanInstall } from './lib/install.jsx';
import { ModalHost, openModal } from './lib/modal.jsx';
import { ToastHost, toast } from './lib/toast.jsx';
import Icon from './components/Icon.jsx';
import BrandVideo from './components/BrandVideo.jsx';
import { ErrorView, EmptyView, Skeleton } from './components/States.jsx';
import Home from './pages/Home.jsx';
import Icons from './pages/Icons.jsx';
import { About, Contact } from './pages/Pages.jsx';
import Community from './pages/Community.jsx';
import SkyeeDocs from './pages/SkyeeDocs.jsx';
import { Download, Project } from './pages/Extra.jsx';
import SupportNote from './components/SupportNote.jsx';
import Ad, { initAutoAds } from './components/Ad.jsx';

const Studio = lazy(() => import('./pages/Studio.jsx'));
const UI = lazy(() => import('./pages/UI.jsx'));

export const NAV = [
  { id: 'home', label: 'Home', ic: 'home', href: '#/' },
  { id: 'docs', label: 'Docs', ic: 'book', href: '#/docs' },
  { id: 'ui', label: 'Build', ic: 'layout', href: '#/ui' },
  { id: 'icons', label: 'Icons', ic: 'grid', href: '#/icons', badge: true },
  { id: 'studio', label: 'Studio', ic: 'bezier', href: '#/studio' },
  { id: 'download', label: 'Download', ic: 'download', href: '#/download' },
  { id: 'community', label: 'Community', ic: 'users', href: '#/community' },
  { id: 'about', label: 'About', ic: 'info', href: '#/about' },
  { id: 'contact', label: 'Contact', ic: 'mail', href: '#/contact' },
];

const ROUTES = {
  home: { title: 'Free SVG icon library & icon maker', C: Home },
  icons: { title: 'Icons', C: Icons },
  studio: { title: 'Creation Studio', C: Studio },
  ui: { title: 'Skyee — free CSS library', C: UI },
  docs: { title: 'Docs', C: SkyeeDocs },
  download: { title: 'Download', C: Download },
  guide: { title: 'Project guide', C: Project },
  community: { title: 'Community', C: Community },
  about: { title: 'About', C: About },
  contact: { title: 'Contact', C: Contact },
};

/* ───── error boundary: a crashing page shows a friendly retry view, the shell stays alive ───── */
class Boundary extends Component {
  state = { err: null };
  static getDerivedStateFromError(err) { return { err }; }
  componentDidCatch(err) { if (window.console) console.error(err); }
  componentDidUpdate(prev) { if (prev.k !== this.props.k && this.state.err) this.setState({ err: null }); }
  render() {
    if (this.state.err) return <ErrorView message={'This page failed to load: ' + (this.state.err.message || 'unknown error')} onRetry={() => this.setState({ err: null })} />;
    return this.props.children;
  }
}

/* ───── popovers ───── */
function Popover({ anchor, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const out = (e) => { if (ref.current && !ref.current.contains(e.target) && !(anchor && anchor.contains(e.target))) onClose(); };
    const esc = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('pointerdown', out, true); document.addEventListener('keydown', esc, true);
    return () => { document.removeEventListener('pointerdown', out, true); document.removeEventListener('keydown', esc, true); };
  }, [anchor, onClose]);
  const r = anchor ? anchor.getBoundingClientRect() : { bottom: 60, right: window.innerWidth - 10 };
  return <div className="pop" role="dialog" ref={ref} style={{ top: Math.min(r.bottom + 8, window.innerHeight - 120), right: Math.max(10, window.innerWidth - r.right) }}>{children}</div>;
}

function Seg({ value, opts, onPick }) {
  return (
    <div className="seg" role="group">
      {opts.map((o) => <button key={o[0]} type="button" aria-pressed={value === o[0]} onClick={() => onPick(o[0])}>{o[2] ? <Icon name={o[2]} /> : null}{o[1]}</button>)}
    </div>
  );
}
function SettingsPanel() {
  const s = useSettings();
  return (
    <div style={{ padding: '8px 10px 12px', display: 'grid', gap: 14 }}>
      <h3 style={{ padding: 0 }}>Appearance</h3>
      <div className="field"><span className="muted" style={{ fontSize: '.8rem', fontWeight: 700 }}>THEME</span>
        <Seg value={s.theme} onPick={(v) => setSetting('theme', v)} opts={[['light', 'Light', 'sun'], ['dark', 'Dark', 'moon'], ['system', 'Auto', 'monitor']]} /></div>
      <label className="field"><span>FONT FAMILY</span>
        <select value={s.font} onChange={(e) => setSetting('font', e.target.value)}>
          {[['system', 'System sans (default)'], ['rounded', 'Rounded'], ['serif', 'Serif'], ['mono', 'Monospace']].map((o) => <option key={o[0]} value={o[0]}>{o[1]}</option>)}
        </select></label>
      <p className="muted" style={{ fontSize: '.8rem', margin: 0 }}>Saved on this device only. Icons always follow the current text colour and font size.</p>
    </div>
  );
}
const NICON = { success: 'check-circle', error: 'x-circle', warning: 'alert-triangle', info: 'info' };
function NotifPanel({ onClose }) {
  const list = useNotifs();
  useEffect(() => { notifs.markRead(); }, []);
  return (
    <div>
      <h3>Notifications{list.length ? <button className="btn btn-sm btn-ghost" onClick={() => { notifs.clear(); onClose(); }}>Clear all</button> : null}</h3>
      {!list.length ? <div className="state" style={{ padding: '28px 10px' }}><div className="state-ic" style={{ width: 56, height: 56, fontSize: 24 }}><Icon name="bell" /></div><p style={{ margin: 0 }}>You are all caught up.</p></div> : null}
      {list.map((n) => (
        <div key={n.id} className={`item ${n.type}${n.read ? '' : ' unread'}`}>
          <Icon name={NICON[n.type] || 'info'} />
          <div>{n.title ? <strong>{n.title} · </strong> : null}{n.msg}<time>{new Date(n.time).toLocaleString()}</time></div>
        </div>
      ))}
    </div>
  );
}

/* ───── command palette (Ctrl/⌘ K or /) ───── */
function Palette({ onClose }) {
  const [q, setQ] = useState(''); const [sel, setSel] = useState(0);
  const canInstall = useCanInstall(); const all = useIcons(); const ul = useRef(null);
  const items = useMemo(() => {
    const dark = document.documentElement.dataset.theme === 'dark';
    const acts = NAV.map((n) => ({ label: 'Go to ' + n.label, ic: n.ic, hint: 'page', run: () => { location.hash = n.href; } }));
    acts.push({ label: 'New icon in Studio', ic: 'plus', hint: 'action', run: () => { location.hash = '#/studio?new=1'; } });
    acts.push({ label: 'Toggle dark / light theme', ic: 'moon', hint: 'action', run: () => setSetting('theme', dark ? 'light' : 'dark') });
    if (canInstall) acts.push({ label: 'Install app', ic: 'download', hint: 'action', run: install });
    const s = q.trim().toLowerCase();
    const a = acts.filter((x) => !s || x.label.toLowerCase().includes(s));
    const ic = s ? all.filter((i) => i.name.includes(s) || i.tags.includes(s)).slice(0, 24).map((i) => ({ label: i.name, ic: i.name, hint: i.category, run: () => { location.hash = '#/icons/' + i.name; } })) : [];
    return a.concat(ic);
  }, [q, all, canInstall]);
  const idx = Math.min(sel, Math.max(items.length - 1, 0));
  useEffect(() => { const on = ul.current && ul.current.querySelector('li.on'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest' }); }, [idx]);
  const run = (it) => { onClose(); if (it) it.run(); };
  const key = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); onClose(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setSel(Math.min(idx + 1, items.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel(Math.max(idx - 1, 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); run(items[idx]); }
  };
  return (
    <div className="palette-back" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="palette" onKeyDown={key}>
        <input type="text" autoFocus placeholder="Search icons, pages and actions…" aria-label="Search" autoComplete="off" spellCheck="false" value={q} onChange={(e) => { setQ(e.target.value); setSel(0); }} />
        <ul role="listbox" ref={ul}>
          {!items.length ? <li className="muted" style={{ cursor: 'default' }}>No results for "{q}"</li> : null}
          {items.map((it, i) => (
            <li key={it.hint + it.label} role="option" className={i === idx ? 'on' : ''} aria-selected={i === idx} onClick={() => run(it)} onMouseMove={() => { if (sel !== i) setSel(i); }}>
              <Icon name={it.ic} />{it.label}<small>{it.hint}</small>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function InstallButton({ className = 'btn btn-primary btn-sm' }) {
  const can = useCanInstall();
  return <button className={className + (can ? '' : ' hide')} type="button" data-install="1" onClick={install}><Icon name="download" /><span>Install app</span></button>;
}

/* ───── App ───── */
export default function App() {
  const route = useRoute(); const settings = useSettings(); const list = useIcons(); const nots = useNotifs();
  const [pop, setPop] = useState(null); const [palette, setPalette] = useState(false);
  const [offline, setOffline] = useState(!navigator.onLine); const [update, setUpdate] = useState(false);
  const bellRef = useRef(null); const setRef = useRef(null); const mainRef = useRef(null);
  const dark = document.documentElement.dataset.theme === 'dark'; void settings;
  const def = ROUTES[route.name]; const unread = nots.filter((n) => !n.read).length;
  const closePop = () => setPop(null);

  /* title, scroll reset, focus */
  useEffect(() => {
    document.title = (def ? def.title : 'Not found') + ' · ' + CFG.name;
    if (route.name !== 'icons') window.scrollTo(0, 0);
  }, [route.name, def]);

  /* one-time boot */
  useEffect(() => {
    const onErr = (() => { let last = 0; return (msg) => { const t = Date.now(); if (t - last < 4000) return; last = t; toast(msg || 'An unexpected error occurred.', 'error', { title: 'Something went wrong' }); }; })();
    const e1 = (e) => { if (e.target && e.target !== window) return; onErr(e.message); };
    const e2 = (e) => onErr((e.reason && e.reason.message) || 'A background task failed.');
    const off = () => { setOffline(true); toast('You are offline. Skyee keeps working.', 'warning', { title: 'Offline' }); };
    const on = () => { setOffline(false); toast('Back online.', 'success', { log: false }); };
    const keys = (e) => {
      const tag = (e.target.tagName || '').toLowerCase();
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette(true); }
      else if (e.key === '/' && !['input', 'textarea', 'select'].includes(tag) && !e.target.isContentEditable) { e.preventDefault(); setPalette(true); }
    };
    window.addEventListener('error', e1); window.addEventListener('unhandledrejection', e2);
    window.addEventListener('offline', off); window.addEventListener('online', on); document.addEventListener('keydown', keys);

    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
      navigator.serviceWorker.register('/sw.js').then((reg) => {
        reg.addEventListener('updatefound', () => {
          const w = reg.installing; if (!w) return;
          w.addEventListener('statechange', () => {
            if (w.state === 'installed' && navigator.serviceWorker.controller) { setUpdate(true); toast('A new version is ready. Reload to update.', 'info', { title: 'Update available', action: { label: 'Reload', onClick: () => location.reload() } }); }
          });
        });
        navigator.serviceWorker.ready.then(async () => {
          // store everything this page already loaded (bundles have hashed names) so the very first visit works offline
          try {
            const c = await caches.open('skyee-v1');
            const urls = performance.getEntriesByType('resource').map((e) => e.name).filter((u) => u.startsWith(location.origin) && !/\.(webm|mp4)$/.test(u));
            await Promise.all(urls.map((u) => c.match(u).then((hit) => hit || c.add(u).catch(() => {}))));
            await c.add('/').catch(() => {});
          } catch (e) { /* ignore */ }
          if (!store.get('offline-ready')) { store.set('offline-ready', 1); toast('Skyee is now available offline.', 'success', { title: 'Offline ready' }); }
        });
      }).catch((e) => { if (window.console) console.warn('Service worker not registered:', e); });
    }
    if (!store.get('welcomed')) { store.set('welcomed', 1); setTimeout(() => toast('Press Ctrl+K (or /) anywhere to search icons and pages. Use the Studio to create your own.', 'info', { title: 'Welcome to Skyee' }), 900); }
    const boot = document.getElementById('boot');
    if (boot) setTimeout(() => { boot.classList.add('gone'); setTimeout(() => boot.remove(), 400); }, 150);
    initAutoAds();
    window.__skyReady = true;
    return () => { window.removeEventListener('error', e1); window.removeEventListener('unhandledrejection', e2); window.removeEventListener('offline', off); window.removeEventListener('online', on); document.removeEventListener('keydown', keys); };
  }, []);

  const mod = /mac/i.test(navigator.platform || '') ? '⌘ K' : 'Ctrl K';
  const cur = (id) => (route.name === id ? 'page' : undefined);
  const nBuilt = list.length;

  const moreMenu = () => {
    openModal({
      title: 'More', size: 'sm',
      content: (api) => (
        <div className="menu-list">
          {['ui', 'community', 'about', 'contact'].map((id) => { const n = NAV.find((x) => x.id === id); return <a key={id} href={n.href} onClick={api.close}><Icon name={n.ic} />{n.label}</a>; })}
          <a href="#" onClick={(e) => { e.preventDefault(); api.close(); install(); }}><Icon name="download" />Install app</a>
          <a href="#" onClick={(e) => { e.preventDefault(); api.close(); setTimeout(() => setPop('settings'), 50); }}><Icon name="palette" />Appearance</a>
        </div>
      ),
    });
  };

  const view = !def
    ? <EmptyView icon="compass" title="Page not found" message={`The page "${route.name}" does not exist.`} actions={<><a className="btn btn-primary" href="#/"><Icon name="home" />Back to home</a><a className="btn btn-ghost" href="#/icons"><Icon name="grid" />Browse icons</a></>} />
    : <Suspense fallback={<Skeleton kind="card" />}><def.C route={route} /></Suspense>;

  return (
    <div className={`app route-${route.name}`}>
      <aside className="rail" aria-label="Main">
        <a className="brand" href="#/" aria-label="Skyee home"><img src="/assets/logo.jpg" alt="" /><span>Skyee<small>{CFG.company}</small></span></a>
        <ul className="nav">
          {NAV.map((n) => <li key={n.id}><a href={n.href} data-nav={n.id} title={n.label} aria-current={cur(n.id)}><Icon name={n.ic} /><span>{n.label}</span>{n.badge ? <span className="badge" id="nav-count">{nBuilt}</span> : null}</a></li>)}
        </ul>
        <div className="rail-film"><BrandVideo className="rail-v" /><a className="rail-join" href="#/community"><Icon name="users" /><span>Join the community</span></a></div>
        <div className="rail-foot"><InstallButton /><div className="rail-note">v{CFG.version} · MIT license</div></div>
      </aside>
      <div className="main-col">
        <header className="topbar">
          <a className="brand" href="#/" aria-label="Skyee home"><img src="/assets/logo.jpg" alt="" /><span>Skyee</span></a>
          <a className="top-film" href="#/community" aria-label="Skyee community" tabIndex={-1}><BrandVideo className="top-v" /></a>
          <button className="searchbtn" aria-label="Search icons and pages" onClick={() => setPalette(true)}><Icon name="search" /><span>Search icons, pages…</span><kbd>{mod}</kbd></button>
          <div className="grow" />
          {CFG.github ? <a className="btn-icon" href={CFG.github} target="_blank" rel="noopener" aria-label="Source code on GitHub" title="Source code"><Icon name="git-branch" /></a> : null}
          <button className="btn-icon" aria-label="Toggle dark mode" title="Toggle dark mode" onClick={() => setSetting('theme', dark ? 'light' : 'dark')}><Icon name={dark ? 'sun' : 'moon'} /></button>
          <button className="btn-icon" ref={setRef} aria-label="Appearance settings" title="Appearance" onClick={() => setPop(pop === 'settings' ? null : 'settings')}><Icon name="palette" /></button>
          <button className="btn-icon rel" ref={bellRef} aria-label="Notifications" onClick={() => setPop(pop === 'notifs' ? null : 'notifs')}><Icon name="bell" /><span className={`dot${unread ? '' : ' hide'}`} id="bell-dot">{unread > 9 ? '9+' : unread}</span></button>
        </header>
        {pop === 'settings' ? <Popover anchor={setRef.current} onClose={closePop}><SettingsPanel /></Popover> : null}
        {pop === 'notifs' ? <Popover anchor={bellRef.current} onClose={closePop}><NotifPanel onClose={closePop} /></Popover> : null}
        <div className={`banner banner-offline${offline ? '' : ' hide'}`} id="offline" role="status"><Icon name="wifi-off" />You are offline. Everything still works — your icons are stored on this device.</div>
        <div className={`banner banner-update${update ? '' : ' hide'}`} id="update" role="status"><Icon name="refresh" /><span className="grow">A new version of Skyee is ready.</span><button className="btn btn-sm btn-primary" onClick={() => location.reload()}>Reload</button></div>
        <main id="view" className="view-in" tabIndex={-1} aria-live="polite" ref={mainRef}>
          <SupportNote />
          <Boundary k={route.hash}>{view}</Boundary>
          <Ad key={route.name} />
        </main>
        <footer className="footer"><span>© {new Date().getFullYear()} {CFG.company} · Open source under the MIT license · <a href="/privacy.html">Privacy policy</a></span><span>{nBuilt} icons · v{CFG.version}</span></footer>
      </div>
      <nav className="bottom-nav" aria-label="Primary">
        {['home', 'icons', 'studio', 'docs'].map((id) => { const n = NAV.find((x) => x.id === id); return <a key={id} href={n.href} data-nav={id} aria-current={cur(id)}><Icon name={n.ic} />{n.label}</a>; })}
        <button type="button" data-nav="more" aria-current={['ui', 'community', 'about', 'contact'].includes(route.name) ? 'page' : undefined} onClick={moreMenu}><Icon name="more-horizontal" />More</button>
      </nav>
      {palette ? <Palette onClose={() => setPalette(false)} /> : null}
      <ModalHost />
      <ToastHost />
    </div>
  );
}
