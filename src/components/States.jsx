import Icon from './Icon.jsx';

export function StateView({ kind, icon, title, message, actions }) {
  return (
    <div className={`state state-${kind}`} role={kind === 'error' ? 'alert' : 'status'}>
      <div className="state-ic"><Icon name={icon} className="sky-icon-2xl" /></div>
      <h2>{title}</h2>
      {message ? <p>{message}</p> : null}
      {actions ? <div className="row center">{actions}</div> : null}
    </div>
  );
}
export function ErrorView({ icon = 'alert-triangle', title = 'Something went wrong', message = 'An unexpected error occurred. You can try again.', onRetry }) {
  return (
    <StateView kind="error" icon={icon} title={title} message={message} actions={<>
      {onRetry ? <button className="btn btn-primary" onClick={onRetry}><Icon name="refresh" />Try again</button> : null}
      <a className="btn btn-ghost" href="#/"><Icon name="home" />Go home</a>
    </>} />
  );
}
export function EmptyView({ icon = 'search', title, message, actions }) { return <StateView kind="empty" icon={icon} title={title} message={message} actions={actions} />; }
export function Skeleton({ kind = 'card' }) {
  const n = kind === 'grid' ? 24 : 4;
  return <div className={`sky-wrap sky-wrap-${kind}`} aria-busy="true" aria-label="Loading">{Array.from({ length: n }, (_, i) => <div key={i} className={`sky sky-${kind}`} />)}</div>;
}
export function Spinner({ label }) { return <span className="spin-label"><Icon name="loader" className="sky-icon-spin" />{label || ''}</span>; }
