import { CFG } from '../config.js';
import { custom, useCustomVersion } from '../lib/custom.js';
import { copy } from '../lib/files.js';
import { toast } from '../lib/toast.jsx';
import { openModal } from '../lib/modal.jsx';
import Icon from '../components/Icon.jsx';
import CodeBlock from '../components/CodeBlock.jsx';
import CommunityBand, { shareSite } from '../components/CommunityBand.jsx';
import { PageHead, LinkBtn, Feature, PlatformsCard } from '../components/Bits.jsx';

const CHECKLIST = ['Drawn on the 24 × 24 grid inside the 2 px safe area', '2 px stroke, round caps and joins', 'Uses simple shapes — fewer than 14', 'One clear meaning; no text or brand logos', 'Lowercase-dash name, e.g. “cloud-upload”', 'Passes all green ticks in the Studio checklist'];

function RequestForm({ refs }) {
  return (
    <div className="grid">
      <label className="field"><span>Icon name or idea</span><input type="text" placeholder="e.g. fingerprint" autoFocus ref={refs.name} /></label>
      <label className="field"><span>Details</span><textarea placeholder="Where would you use it? Describe how it should look." ref={refs.why} /></label>
    </div>
  );
}
function request() {
  const refs = { name: { current: null }, why: { current: null } };
  openModal({
    title: 'Request an icon', content: <RequestForm refs={refs} />,
    actions: [{ label: 'Cancel' }, {
      label: CFG.email ? 'Open email' : 'Copy request', primary: true, close: false,
      onClick: () => {
        const name = refs.name.current.value.trim();
        if (!name) { toast('Please enter an icon name or idea.', 'error', { log: false }); refs.name.current.focus(); return; }
        const t = 'Icon request: ' + name + '\n\n' + refs.why.current.value.trim() + '\n\n— From the Skyee app';
        if (CFG.email) location.href = 'mailto:' + CFG.email + '?subject=' + encodeURIComponent('[Skyee] Icon request: ' + name) + '&body=' + encodeURIComponent(t); else copy(t, 'Request');
      },
    }],
  });
}

export default function Community() {
  useCustomVersion();
  const mine = custom.names(); const site = CFG.website || 'https://YOUR-DOMAIN';
  const badge = `<a href="${site}" style="display:inline-flex;gap:8px;align-items:center;font:600 14px system-ui;text-decoration:none;color:#051329;border:1px solid #d8d9ea;border-radius:999px;padding:6px 12px 6px 8px"><img src="${site}/assets/logo.jpg" width="22" height="22" alt="">Icons by Skyee</a>`;
  return (
    <div>
      <PageHead title="Community">Skyee grows with the people who use it. Draw an icon, send it in, and if it is good it joins the library for everyone.</PageHead>
      <CommunityBand big />
      <h2 style={{ marginTop: 28 }}>Three ways to take part</h2>
      <div className="grid c3">
        <Feature ic="bezier" title="Create" to={<a className="btn btn-primary" href="#/studio?new=1">Open Studio</a>}>Draw an icon in the Studio with guides, alignment and auto layout.</Feature>
        <Feature ic="mail-send" title="Send it in" to={<a className="btn" href="#/contact">Contact us</a>}>Download the SVG and email it with one click. We review every submission.</Feature>
        <Feature ic="sparkles" title="Request" to={<button className="btn" type="button" onClick={request}>Request an icon</button>}>Missing something? Tell us which icon you need.</Feature>
      </div>
      <section className="section"><div className="card row between"><div className="grow"><h3 style={{ margin: '0 0 4px' }}>Contributor guide</h3><p className="muted" style={{ margin: 0 }}>What every file does, and the exact steps to add an icon, a component, a utility, a theme or a docs page.</p></div>
        <a className="btn btn-primary" href="#/guide"><Icon name="book" />Open the project guide</a></div></section>
      <section className="section"><h2>Icon checklist</h2><p className="lead">Icons that follow these rules are accepted fastest:</p>
        <div className="card"><div className="grid" style={{ gap: 8 }}>
          {CHECKLIST.map((c) => <div key={c} className="row" style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}><span className="ok-text" style={{ fontSize: 20, display: 'grid' }}><Icon name="check-circle" /></span>{c}</div>)}
        </div></div></section>
      <section className="section"><h2>How a submission works</h2>
        <ol className="steps" style={{ marginTop: 14 }}>
          <li><div><b>Draw</b><div className="muted">Use the Studio. The checklist turns green when your icon fits the grid.</div></div></li>
          <li><div><b>Send</b><div className="muted">Press “Send to Skyee team”. Your name, category and tags travel inside the SVG file.</div></div></li>
          <li><div><b>Review</b><div className="muted">The maintainers check quality and style. Accepted icons are added to the library in the next release.</div></div></li>
        </ol></section>
      {mine.length ? (
        <section className="section"><h2>Your icons</h2><p className="lead">Saved on this device. Ready to send?</p>
          <div className="icon-grid" style={{ marginTop: 12 }}>{mine.map((n) => <a key={n} className="tile" href={'#/icons/' + n}><Icon name={n} /><span className="n">{n}</span></a>)}</div></section>
      ) : null}
      <section className="section"><h2>Show you use Skyee</h2><p className="lead">Add this badge to your README or site footer — it links people back to the library.</p>
        <div className="card"><a className="sky-badge" href={CFG.website || location.href.replace(/#.*$/, '')}><img src="/assets/logo.jpg" alt="" width="22" height="22" />Icons by Skyee</a>
          <CodeBlock code={badge} lang="html" label="badge HTML" /></div></section>
      <section className="section"><div className="card row between"><div className="grow"><h3 style={{ margin: '0 0 4px' }}>Spread the word</h3><p className="muted" style={{ margin: 0 }}>Tell one designer or developer friend — that is how free tools grow.</p></div>
        <button className="btn btn-primary btn-shine" type="button" onClick={shareSite}><Icon name="share" />Share Skyee</button></div></section>
      <PlatformsCard title={'More from ' + CFG.company} />
      <section className="section"><div className="card"><h3>Be kind</h3><p className="muted" style={{ margin: 0 }}>Credit other people’s work, only submit icons you drew yourself, and keep feedback respectful. Everyone here is making something free for everyone else.</p>
        {CFG.github ? <div className="row" style={{ marginTop: 12 }}><LinkBtn href={CFG.github} ic="git-branch" label="GitHub" /></div> : null}</div></section>
    </div>
  );
}
