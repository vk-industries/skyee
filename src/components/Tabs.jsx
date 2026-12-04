import { useState } from 'react';

/** items: [{ label, content: ReactNode }] — arrow keys switch tabs. */
export default function Tabs({ items, initial = 0 }) {
  const [cur, setCur] = useState(initial);
  const onKey = (e) => {
    if (e.key === 'ArrowRight') setCur((cur + 1) % items.length);
    if (e.key === 'ArrowLeft') setCur((cur - 1 + items.length) % items.length);
  };
  return (
    <div>
      <div className="tabs" role="tablist" onKeyDown={onKey}>
        {items.map((it, i) => <button key={it.label} type="button" role="tab" aria-selected={cur === i} tabIndex={cur === i ? 0 : -1} onClick={() => setCur(i)} ref={(el) => { if (el && cur === i && document.activeElement && document.activeElement.parentElement === el.parentElement) el.focus(); }}>{it.label}</button>)}
      </div>
      <div className="tab-body">{items[cur].content}</div>
    </div>
  );
}
