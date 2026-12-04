/* Modals: openModal({ title, size, content, actions, onClose }) from anywhere; <ModalHost/> renders them at the app root.
   content: ReactNode or (api) => ReactNode.  actions: [{ label, primary, danger, close=true, onClick }] */
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { createEmitter } from './store.js';
import Icon from '../components/Icon.jsx';

let stack = []; const em = createEmitter(); let uid = 0;
const set = (next) => { stack = next; em.emit(); };

export function openModal(o) {
  const id = ++uid;
  const api = { id, close: () => closeModal(id) };
  set([...stack, { id, o, api, prev: document.activeElement }]);
  return api;
}
function closeModal(id) {
  const m = stack.find((x) => x.id === id); if (!m) return;
  set(stack.filter((x) => x.id !== id));
  if (m.prev && m.prev.focus) m.prev.focus();
  if (m.o.onClose) m.o.onClose();
}

export function confirmDialog(msg, o = {}) {
  return new Promise((res) => {
    let done = false; const fin = (v) => { if (!done) { done = true; res(v); } };
    openModal({
      title: o.title || 'Are you sure?', size: 'sm', content: <p>{msg}</p>, onClose: () => fin(false),
      actions: [{ label: 'Cancel', onClick: () => fin(false) }, { label: o.ok || 'Confirm', danger: !!o.danger, primary: !o.danger, onClick: () => fin(true) }],
    });
  });
}

function Modal({ m }) {
  const { o, api } = m; const box = useRef(null);
  useEffect(() => {
    const onKey = (e) => {
      if (stack[stack.length - 1]?.id !== m.id) return;
      if (e.key === 'Escape') { e.stopPropagation(); api.close(); }
      if (e.key === 'Tab' && box.current) {
        const f = [...box.current.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter((x) => !x.disabled && x.offsetParent !== null);
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey, true);
    const t = setTimeout(() => { const f = box.current && (box.current.querySelector('[autofocus],input,textarea,select,.modal-foot .btn-primary,.modal-foot .btn') || box.current.querySelector('.modal-head button')); if (f) f.focus(); }, 30);
    return () => { document.removeEventListener('keydown', onKey, true); clearTimeout(t); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="modal-back" onMouseDown={(e) => { if (e.target === e.currentTarget) api.close(); }}>
      <div className={`modal ${o.size || ''}`} role="dialog" aria-modal="true" aria-label={o.title || 'Dialog'} ref={box}>
        <div className="modal-head"><h2>{o.title || ''}</h2><button className="btn-icon" aria-label="Close" onClick={() => api.close()}><Icon name="x" /></button></div>
        <div className="modal-body">{typeof o.content === 'function' ? o.content(api) : o.content}</div>
        {o.actions ? (
          <div className="modal-foot">
            {o.actions.map((a, i) => (
              <button key={i} className={`btn ${a.primary ? 'btn-primary' : a.danger ? 'btn-danger' : 'btn-ghost'}`} onClick={() => { if (a.onClick) a.onClick(api); if (a.close !== false) api.close(); }}>{a.label}</button>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function ModalHost() {
  const list = useSyncExternalStore(em.subscribe, () => stack);
  useEffect(() => { document.body.classList.toggle('no-scroll', list.length > 0); }, [list.length]);
  return <>{list.map((m) => <Modal key={m.id} m={m} />)}</>;
}
