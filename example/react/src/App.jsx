import { useEffect, useState } from 'react';

/* Tiny reusable component: <Icon name="home" size={24} />  →  <i class="sky-icon sky-icon-home">.  The CSS comes from the library link in index.html. */
const Icon = ({ name, size, className = '', style, ...rest }) => (
  <i className={`sky-icon sky-icon-${name} ${className}`.trim()} style={{ fontSize: size, ...style }} aria-hidden="true" {...rest} />
);

const BASE = import.meta.env.VITE_SKYEE_ICONS_URL; // set in .env

export default function App() {
  const [names, setNames] = useState([]);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('Checking…');
  const [likes, setLikes] = useState(0);

  useEffect(() => {
    // icons.json lists every icon, so the example always shows what your library really contains
    fetch(BASE + 'icons.json').then((r) => r.json()).then((d) => { setNames(d.icons); setStatus(`Connected — ${d.count} icons from ${BASE}`); })
      .catch(() => setStatus(`Could not read ${BASE}icons.json — check VITE_SKYEE_ICONS_URL in .env`));
  }, []);

  const shown = names.filter((i) => `${i.name} ${i.tags} ${i.category}`.includes(q.trim().toLowerCase()));
  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', maxWidth: 960, margin: '0 auto', padding: 24 }}>
      <h1 style={{ color: '#051329', display: 'flex', gap: 10, alignItems: 'center' }}><Icon name="home" size={32} /> Skyee — React example</h1>
      <p style={{ padding: '10px 14px', borderRadius: 10, background: status.startsWith('Connected') ? '#eaf8f0' : '#fdeceb', fontWeight: 600 }} role="status">{status}</p>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', margin: '18px 0' }}>
        <button onClick={() => setLikes(likes + 1)} style={{ display: 'inline-flex', gap: 8, alignItems: 'center', padding: '9px 16px', borderRadius: 10, border: 0, background: '#051329', color: '#fff', font: 'inherit', cursor: 'pointer' }}>
          <Icon name="heart" /> Like ({likes})
        </button>
        <Icon name="loader" size={28} className="sky-icon-spin" style={{ color: '#051329' }} />
        <Icon name="bell" size={28} className="sky-icon-pulse" style={{ color: '#d97706' }} />
        <Icon name="rocket" size={40} style={{ color: '#2563eb' }} />
      </div>

      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search icons…" aria-label="Search icons" style={{ font: 'inherit', padding: '9px 12px', border: '1px solid #d8d9ea', borderRadius: 10, width: '100%', boxSizing: 'border-box' }} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(96px, 1fr))', gap: 10, marginTop: 14 }}>
        {shown.map((i) => (
          <button key={i.name} title={`<i class="sky-icon sky-icon-${i.name}"></i>`} onClick={() => navigator.clipboard && navigator.clipboard.writeText(`<i className="sky-icon sky-icon-${i.name}" />`)}
            style={{ display: 'grid', justifyItems: 'center', gap: 6, padding: '12px 6px', border: '1px solid #d8d9ea', borderRadius: 12, background: '#fff', cursor: 'pointer', font: 'inherit' }}>
            <Icon name={i.name} size={28} /><span style={{ fontSize: 11, color: '#5b6075', fontFamily: 'monospace' }}>{i.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
