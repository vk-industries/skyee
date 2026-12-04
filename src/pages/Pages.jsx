/* About + Contact */
import { useEffect, useMemo, useRef, useState } from 'react';
import { CFG } from '../config.js';
import { SkyeeIcons } from '../lib/skyee-icons.js';
import { store } from '../lib/store.js';
import { debounce } from '../lib/utils.js';
import { copy, download } from '../lib/files.js';
import { toast } from '../lib/toast.jsx';
import Icon from '../components/Icon.jsx';
import BusyButton from '../components/BusyButton.jsx';
import { PageHead, LinkBtn, Feature, PlatformsCard } from '../components/Bits.jsx';

function GridDiagram() {
  const lines = [];
  for (let i = 0; i <= 24; i++) {
    lines.push(<line key={'v' + i} x1={i} y1={0} x2={i} y2={24} style={{ stroke: 'var(--line)', strokeWidth: 0.05 }} />);
    lines.push(<line key={'h' + i} x1={0} y1={i} x2={24} y2={i} style={{ stroke: 'var(--line)', strokeWidth: 0.05 }} />);
  }
  return (
    <svg viewBox="0 0 24 24" width="100%" style={{ maxWidth: 300, display: 'block', margin: 'auto' }} role="img" aria-label="A 24 pixel icon grid with a 2 pixel safe area">
      {lines}
      <rect x="0" y="0" width="24" height="24" style={{ fill: 'none', stroke: 'var(--line-strong)', strokeWidth: 0.1 }} />
      <rect x="2" y="2" width="20" height="20" rx="1" style={{ fill: 'var(--accent-soft)', stroke: 'var(--accent)', strokeWidth: 0.1, strokeDasharray: '.5 .3' }} />
      <circle cx="12" cy="12" r="10" style={{ fill: 'none', stroke: 'var(--accent)', strokeWidth: 0.06, strokeDasharray: '.4 .3', opacity: 0.7 }} />
      <g fill="none" stroke="var(--text)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: SkyeeIcons.get('rocket') }} />
    </svg>
  );
}

const RULES = [['24 × 24 grid', 'Every icon is drawn on the same square so sizes stay predictable.'], ['2 px stroke', 'One line weight across the set — nothing looks heavier than its neighbour.'], ['Round caps & joins', 'Friendly, modern endings that stay crisp at 16 px.'], ['2 px safe area', 'Artwork stays inside the dashed frame so icons align in rows.'], ['currentColor only', 'No hard-coded colours: icons follow your text and theme.']];
const RULE_IC = ['grid', 'line', 'circle', 'frame', 'palette'];

export function About() {
  return (
    <div>
      <PageHead title="About Skyee">{CFG.tagline}</PageHead>
      <div className="card" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.3fr) minmax(0,1fr)', gap: 28, alignItems: 'center' }}>
        <div><h2>Why it exists</h2>
          <p className="lead" style={{ fontSize: '1rem' }}>Designers and developers lose time hunting for icons that match, converting files and fighting heavy design tools. Skyee gives you one consistent set, one HTML tag to use it, and a Studio that makes creating a new icon as simple as drawing a few shapes.</p>
          <p>{CFG.company} builds open-source tools. Skyee is free to use, free to change and free to ship — no accounts, no tracking, no backend.</p></div>
        <div><GridDiagram /><p className="muted" style={{ textAlign: 'center', fontSize: '.82rem', margin: '8px 0 0' }}>The Skyee grid: 24 px canvas, 2 px safe area, circle &amp; square keylines.</p></div>
      </div>
      <section className="section"><h2>Design principles</h2>
        <div className="grid c3" style={{ marginTop: 12 }}>{RULES.map((r, i) => <Feature key={r[0]} ic={RULE_IC[i]} title={r[0]}>{r[1]}</Feature>)}</div></section>
      <section className="section"><h2>How it is built</h2>
        <div className="grid c3" style={{ marginTop: 12 }}>
          <Feature ic="shield" title="Light on dependencies">Built with React and Vite. Only react and react-dom are needed — no icon packages, no UI kits.</Feature>
          <Feature ic="server" title="Static only">Host the built folder anywhere. No server, database or cloud account is needed.</Feature>
          <Feature ic="download" title="Installable">A Progressive Web App: install on phone, tablet or desktop and use it offline.</Feature>
        </div></section>
      <PlatformsCard title={'Other platforms by ' + CFG.company} />
      <section className="section"><div className="card row between">
        <div><h2 style={{ marginBottom: 2 }}>Open source, MIT licensed</h2><p className="muted" style={{ margin: 0 }}>Use it in any personal or commercial project. Attribution is appreciated, not required.</p></div>
        <div className="row"><LinkBtn href={CFG.github} ic="git-branch" label="Source code" /><a className="btn btn-primary" href="#/community"><Icon name="users" />Join the community</a></div></div></section>
    </div>
  );
}

const TOPICS = ['General question', 'Icon request', 'Report a bug', 'Partnership or business', 'Press', 'Other'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function Contact() {
  const [f, setF] = useState(() => store.get('contact-draft', { name: '', email: '', topic: TOPICS[0], message: '' }));
  const [err, setErr] = useState({}); const [done, setDone] = useState(false);
  const refs = { name: useRef(), email: useRef(), message: useRef() };
  const save = useMemo(() => debounce((v) => store.set('contact-draft', v), 300), []);
  useEffect(() => () => save.cancel && save.cancel(), [save]);
  const upd = (k) => (e) => { const v = { ...f, [k]: e.target.value }; setF(v); save(v); };
  const text = () => 'Topic: ' + f.topic + '\nName: ' + f.name.trim() + '\nEmail: ' + f.email.trim() + '\n\n' + f.message.trim() + '\n\n— Sent from the Skyee app';
  const mailto = () => 'mailto:' + CFG.email + '?subject=' + encodeURIComponent('[Skyee] ' + f.topic) + '&body=' + encodeURIComponent(text());

  const validate = () => {
    const e = {};
    if (!f.name.trim()) e.name = 'Please tell us your name.';
    if (!EMAIL_RE.test(f.email.trim())) e.email = 'Enter a valid email address so we can reply.';
    if (f.message.trim().length < 10) e.message = 'Please write at least a few words (10+ characters).';
    setErr(e);
    const first = ['name', 'email', 'message'].find((k) => e[k]);
    if (first) refs[first].current && refs[first].current.focus();
    return !first;
  };
  const submit = async (ev) => {
    ev.preventDefault();
    if (!validate()) { toast('Please fix the highlighted fields.', 'error', { log: false }); return; }
    await new Promise((r) => setTimeout(r, 450));
    store.remove('contact-draft'); setDone(true); toast('Message prepared.', 'success', { log: false });
    if (CFG.email) setTimeout(() => { location.href = mailto(); }, 350);
  };
  const direct = [LinkBtn({ href: CFG.email ? 'mailto:' + CFG.email : '', ic: 'mail', label: CFG.email }), LinkBtn({ href: CFG.github, ic: 'git-branch', label: 'GitHub issues' }), LinkBtn({ href: CFG.website, ic: 'globe', label: 'Website' })].filter(Boolean);

  return (
    <div>
      <PageHead title="Contact">Questions, icon requests, bug reports or partnerships — we read everything.</PageHead>
      <div className="grid" style={{ gridTemplateColumns: 'minmax(0,1.6fr) minmax(0,1fr)', alignItems: 'start' }}>
        {done ? (
          <div className="card"><div className="state" style={{ padding: '24px 8px' }}>
            <div className="state-ic" style={{ background: 'color-mix(in srgb,var(--ok) 14%,transparent)', color: 'var(--ok)' }}><Icon name="check-circle" /></div>
            <h2>{CFG.email ? 'Your message is ready' : 'Message prepared'}</h2>
            <p>{CFG.email ? 'Your email app should open with the message filled in. If it did not, use the buttons below.' : 'This site has no mail server, so nothing is sent automatically. Copy your message and email it to the team.'}</p>
            <div className="row center">
              {CFG.email ? <a className="btn btn-primary" href={mailto()}><Icon name="mail-send" />Open email app</a> : null}
              <button className="btn" type="button" onClick={() => copy(text(), 'Message')}><Icon name="copy" />Copy message</button>
              <button className="btn btn-ghost" type="button" onClick={() => download('skyee-icons-message.txt', text())}><Icon name="download" />Save as .txt</button>
              <button className="btn btn-ghost" type="button" onClick={() => { setF({ ...f, message: '' }); setDone(false); }}><Icon name="edit" />Write another</button>
            </div></div></div>
        ) : (
          <form className="card grid" noValidate onSubmit={(e) => e.preventDefault()}>
            <div className="grid c2">
              <label className="field"><span>Name</span><input ref={refs.name} type="text" value={f.name} autoComplete="name" aria-label="Your name" aria-invalid={err.name ? true : undefined} onChange={upd('name')} /><div className="field-err" role="alert">{err.name}</div></label>
              <label className="field"><span>Email</span><input ref={refs.email} type="email" value={f.email} autoComplete="email" aria-label="Your email" aria-invalid={err.email ? true : undefined} onChange={upd('email')} /><div className="field-err" role="alert">{err.email}</div></label>
            </div>
            <label className="field"><span>Topic</span><select aria-label="Topic" value={f.topic} onChange={upd('topic')}>{TOPICS.map((t) => <option key={t}>{t}</option>)}</select></label>
            <label className="field"><span>Message</span><textarea ref={refs.message} aria-label="Message" placeholder="How can we help?" rows={6} value={f.message} aria-invalid={err.message ? true : undefined} onChange={upd('message')} /><div className="field-err" role="alert">{err.message}</div></label>
            <BusyButton className="btn btn-primary btn-lg" type="submit" busyLabel="Preparing…" onRun={submit}><Icon name="send" />Prepare message</BusyButton>
          </form>
        )}
        <div className="grid">
          <div className="card"><h3>Direct links</h3>{direct.length ? <div className="row" style={{ marginTop: 8 }}>{direct.map((d, i) => <span key={i}>{d}</span>)}</div> : <p className="muted" style={{ margin: 0 }}>Use the form — we will prepare an email you can send in one click.</p>}</div>
          <Feature ic="bezier" title="Have an icon to share?" to={<a className="btn" href="#/studio?new=1">Open Studio</a>}>Draw it in the Studio and press “Send to Skyee team”. It attaches a ready-to-use SVG.</Feature>
          <div className="card"><h3>Quick answers</h3>
            <details className="faq"><summary>Is my message stored anywhere?<Icon name="chevron-down" /></summary><div className="a">Only a draft in your own browser, removed after you prepare the message. There is no server.</div></details>
            <details className="faq"><summary>How fast do you reply?<Icon name="chevron-down" /></summary><div className="a">We answer as soon as we can. Bug reports with the icon name and a screenshot are fastest.</div></details></div>
        </div>
      </div>
    </div>
  );
}

