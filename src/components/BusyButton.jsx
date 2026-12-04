import { useState } from 'react';
import { Spinner } from './States.jsx';
import { toast } from '../lib/toast.jsx';

/** Button that runs an async job: shows a spinner, blocks double clicks, reports failures as a toast. */
export default function BusyButton({ onRun, busyLabel, children, disabled, ...rest }) {
  const [busy, setBusy] = useState(false);
  const click = async (e) => {
    if (busy) return; setBusy(true);
    try { await onRun(e); } catch (err) { toast((err && err.message) || 'Something went wrong', 'error', { title: 'Action failed' }); }
    setBusy(false);
  };
  return <button type="button" {...rest} disabled={busy || disabled} aria-busy={busy || undefined} onClick={click}>{busy ? <Spinner label={busyLabel} /> : children}</button>;
}
