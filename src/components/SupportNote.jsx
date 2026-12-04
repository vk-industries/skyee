/* Neutral once-per-day note. Not a gate: it never blocks the site and never asks anyone to click or view ads (AdSense policy). */
import { useState } from 'react';
import { CFG } from '../config.js';

const KEY = 'skyee-support-day';
const today = () => new Date().toISOString().slice(0, 10);
const seen = () => { try { return localStorage.getItem(KEY) === today(); } catch { return false; } };

export default function SupportNote() {
  const [hide, setHide] = useState(seen);
  if (hide || !(CFG.adsenseClient || CFG.adsensePreview)) return null;
  const close = () => { try { localStorage.setItem(KEY, today()); } catch { /* private mode */ } setHide(true); };
  return (
    <div className="banner" role="note"><span className="grow">Skyee is free and open source. Ads help pay for hosting. Thank you!</span><button type="button" className="btn btn-sm btn-primary" onClick={close}>Got it</button></div>
  );
}
