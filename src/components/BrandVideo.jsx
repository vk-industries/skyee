import { useEffect, useRef } from 'react';

/** Brand film (public/assets/brand.webm). Muted loop, pauses when the tab is hidden, respects reduced-motion / Data Saver. Click toggles play. */
export default function BrandVideo({ className = '' }) {
  const ref = useRef(null);
  const state = useRef({ manual: false, calm: false });
  useEffect(() => {
    const v = ref.current; if (!v) return undefined;
    let calm = false;
    try { calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !!(navigator.connection && navigator.connection.saveData); } catch (e) { /* ignore */ }
    state.current.calm = calm;
    v.muted = true; v.disablePictureInPicture = true;
    const play = () => { const p = v.play(); if (p && p.catch) p.catch(() => {}); };
    /* play only while the video is actually on screen (hidden copies in other layouts never decode) */
    let shown = false; let io = null;
    if (!calm) {
      if ('IntersectionObserver' in window) {
        io = new IntersectionObserver((es) => { shown = es[es.length - 1].isIntersecting; if (shown && !document.hidden && !state.current.manual) { v.preload = 'auto'; play(); } else if (!shown) v.pause(); }, { threshold: 0.2 });
        io.observe(v);
      } else { shown = true; v.addEventListener('loadeddata', play); play(); }
    }
    const vis = () => { if (document.hidden || !shown) v.pause(); else if (!calm && !state.current.manual) play(); };
    document.addEventListener('visibilitychange', vis);
    return () => { if (io) io.disconnect(); v.removeEventListener('loadeddata', play); document.removeEventListener('visibilitychange', vis); };
  }, []);
  const toggle = () => { const v = ref.current; state.current.manual = true; if (v.paused) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } else v.pause(); };
  return (
    <video ref={ref} className={`brand-video ${className}`} loop muted playsInline preload="none" poster="/assets/brand-poster.jpg"
      aria-label="Skyee brand film. Click to play or pause." title="Click to play / pause" onClick={toggle}
      onError={(e) => e.currentTarget.classList.add('is-poster')}>
      <source src="/assets/brand.webm" type="video/webm" onError={(e) => e.currentTarget.parentElement.classList.add('is-poster')} />
    </video>
  );
}
