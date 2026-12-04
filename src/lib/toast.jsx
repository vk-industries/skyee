/* Toasts: call toast(msg, type, opts) from anywhere; <ToastHost/> renders them once at the app root. */
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createEmitter } from './store.js';
import { notifs } from './notifs.js';
import Icon from '../components/Icon.jsx';

const ICONS = { success: 'check-circle', error: 'x-circle', warning: 'alert-triangle', info: 'info' };
let items = []; const em = createEmitter();
const set = (next) => { items = next; em.emit(); };

/** toast(message, 'success'|'error'|'warning'|'info', { title, timeout, log:false, action:{label,onClick} }) */
export function toast(msg, type, opts = {}) {
  type = ICONS[type] ? type : 'info';
  const id = Date.now() + Math.random();
  set([...items, { id, msg, type, ...opts }].slice(-4));
  if (opts.log !== false) notifs.add({ type, title: opts.title || '', msg });
  return { close: () => set(items.filter((t) => t.id !== id)) };
}

function ToastItem({ t }) {
  const [out, setOut] = useState(false);
  const timer = useRef(0);
  const close = () => { clearTimeout(timer.current); setOut(true); setTimeout(() => set(items.filter((x) => x.id !== t.id)), 200); };
  const start = () => { timer.current = setTimeout(close, t.timeout || (t.type === 'error' ? 8000 : 4200)); };
  useEffect(() => { start(); return () => clearTimeout(timer.current); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className={`toast toast-${t.type}${out ? ' out' : ''}`} role={t.type === 'error' ? 'alert' : 'status'} onMouseEnter={() => clearTimeout(timer.current)} onMouseLeave={start}>
      <span className="toast-ic"><Icon name={ICONS[t.type]} /></span>
      <div className="toast-body">{t.title ? <strong>{t.title}</strong> : null}<span>{t.msg}</span></div>
      {t.action ? <button className="btn btn-sm btn-ghost" onClick={() => { close(); t.action.onClick(); }}>{t.action.label}</button> : null}
      <button className="btn-icon btn-sm" aria-label="Dismiss" onClick={close}><Icon name="x" /></button>
    </div>
  );
}

export function ToastHost() {
  const list = useSyncExternalStore(em.subscribe, () => items);
  return <div id="toasts" aria-live="polite" aria-atomic="false">{list.map((t) => <ToastItem key={t.id} t={t} />)}</div>;
}
