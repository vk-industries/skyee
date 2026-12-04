/* Hash router: #/icons/home?q=heart → { name:'icons', parts:['home'], query:{q:'heart'} } */
import { useMemo, useSyncExternalStore } from 'react';

export function parseHash(hash) {
  let raw = String(hash || '').replace(/^#\/?/, ''); const query = {}; const qi = raw.indexOf('?');
  if (qi >= 0) {
    raw.slice(qi + 1).split('&').forEach((p) => { if (p) { const kv = p.split('='); query[decodeURIComponent(kv[0])] = decodeURIComponent((kv[1] || '').replace(/\+/g, ' ')); } });
    raw = raw.slice(0, qi);
  }
  const parts = raw.split('/').filter(Boolean).map(decodeURIComponent);
  return { name: parts[0] || 'home', parts: parts.slice(1), query, hash };
}
const subscribe = (f) => { window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f); };
export function useRoute() {
  const hash = useSyncExternalStore(subscribe, () => location.hash);
  return useMemo(() => parseHash(hash), [hash]);
}
export const go = (hash) => { location.hash = hash; };
