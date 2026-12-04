/* Google AdSense slot. Renders nothing until VITE_ADSENSE_CLIENT is set in .env (publisher id like ca-pub-1234567890123456).
   VITE_ADSENSE_SLOT (optional) is the ad-unit id from your AdSense account; without it Auto ads are used. */
import { useEffect, useRef } from 'react';
import { CFG } from '../config.js';

let loaded = false;
function loadScript(client) {
  if (loaded || document.querySelector('script[data-sky-adsense]')) { loaded = true; return; }
  loaded = true;
  const s = document.createElement('script');
  s.async = true; s.crossOrigin = 'anonymous'; s.dataset.skyAdsense = '1';
  s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(client);
  document.head.appendChild(s);
}

export default function Ad({ slot, className = '', label = 'Advertisement' }) {
  const ref = useRef(null);
  const client = CFG.adsenseClient;
  const unit = slot || CFG.adsenseSlot;
  useEffect(() => {
    if (!client || !unit || !ref.current) return;
    loadScript(client);
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) { /* ad blockers or duplicate push: ignore */ }
  }, [client, unit]);
  if (!client) return CFG.adsensePreview ? <aside className={'ad-slot ad-preview ' + className} aria-label={label}><span>Ad slot — shown here on every page once VITE_ADSENSE_CLIENT is set</span></aside> : null; // no publisher id → nothing in production
  if (!unit) return null;   // Auto ads mode: the script is loaded by index.html / loadScript below
  return (
    <aside className={'ad-slot ' + className} aria-label={label}>
      <small className="ad-label">{label}</small>
      <ins ref={ref} className="adsbygoogle" style={{ display: 'block' }} data-ad-client={client} data-ad-slot={unit} data-ad-format="auto" data-full-width-responsive="true" />
    </aside>
  );
}

/** Call once at startup: enables Auto ads when only a publisher id is configured. */
export function initAutoAds() {
  if (CFG.adsenseClient && !CFG.adsenseSlot) loadScript(CFG.adsenseClient);
}
