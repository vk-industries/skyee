import { CFG } from '../config.js';
import Icon from './Icon.jsx';

export function PageHead({ title, children }) { return <div className="page-head"><h1>{title}</h1><p>{children}</p></div>; }

export function LinkBtn({ href, ic, label }) {
  return href ? <a className="btn" href={href} target="_blank" rel="noopener"><Icon name={ic} />{label}</a> : null;
}

export function Feature({ ic, title, children, to }) {
  return <div className="card feature"><div className="ico"><Icon name={ic} /></div><h3>{title}</h3><p>{children}</p>{to}</div>;
}

export function PlatformsCard({ title }) {
  if (!CFG.platforms || !CFG.platforms.length) return null;
  return (
    <section className="section"><h2>{title || 'More from ' + CFG.company}</h2>
      <div className="grid c3" style={{ marginTop: 12 }}>
        {CFG.platforms.map((pl) => (
          <a key={pl.url} className="card feature" href={pl.url} target="_blank" rel="noopener" style={{ color: 'inherit', textDecoration: 'none' }}>
            <div className="ico"><Icon name="globe" /></div><h3>{pl.name}</h3><p>{pl.description || ''}</p>
            <span className="row" style={{ color: 'var(--accent)', fontWeight: 700, fontSize: '.86rem' }}>Visit<Icon name="arrow-up-right" /></span>
          </a>
        ))}
      </div>
    </section>
  );
}
