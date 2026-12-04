import { SkyeeIcons } from '../lib/skyee-icons.js';
import { useIcons } from '../lib/custom.js';
import { copy } from '../lib/files.js';
import Icon from './Icon.jsx';
import BrandVideo from './BrandVideo.jsx';

export function shareSite() {
  const url = location.href.replace(/#.*$/, '');
  const data = { title: 'Skyee', text: 'Free open-source SVG icons and an icon maker — Skyee by V K INDUSTRIES', url };
  if (navigator.share) navigator.share(data).catch(() => {}); else copy(url, 'Link');
}

/** "Join the community" band used on Home and Community. */
export default function CommunityBand({ big }) {
  const n = useIcons().filter((i) => !i.custom).length;
  const wall = ['bezier', 'heart', 'sparkles', 'users', 'palette', 'rocket', 'lotus', 'crown'];
  return (
    <section className={`community-band${big ? ' big' : ''}`}>
      <div className="cb-video"><BrandVideo className="cb-v" /></div>
      <div className="cb-body">
        <span className="badge"><Icon name="users" /> Community-built</span>
        <h2>Draw it. Send it. See it in the library.</h2>
        <p>Skyee is free for everyone and grows with designers and developers like you. Create an icon in the Studio, send it with one click, and every accepted icon is added to the next release with your name on it.</p>
        <div className="cb-stats">
          {[[`${n}+`, 'unique icons'], ['100%', 'free & open source'], ['0', 'accounts needed']].map((x) => <div key={x[1]}><b>{x[0]}</b><span>{x[1]}</span></div>)}
        </div>
        <div className="row">
          <a className="btn btn-primary btn-shine" href="#/studio?new=1"><Icon name="bezier" />Draw an icon</a>
          <a className="btn" href="#/community"><Icon name="users" />Join the community</a>
          <button className="btn" type="button" onClick={shareSite}><Icon name="share" />Share Skyee</button>
        </div>
        <div className="wall" aria-hidden="true">
          {wall.map((nm, i) => <span key={nm} className="wall-tile" style={{ '--i': i }}><Icon name={SkyeeIcons.has(nm) ? nm : 'star'} /></span>)}
          <a className="wall-tile wall-you" href="#/studio?new=1" title="Your icon could be here" style={{ '--i': 8 }}><Icon name="plus" /></a>
        </div>
      </div>
    </section>
  );
}
