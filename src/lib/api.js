/* Optional Skyee API helper. Does nothing until VITE_SKYEE_API_BASE is set in .env.
   The API KEY (VITE_SKYEE_API_KEY) is PUBLIC: it identifies your site, like an AdSense id. Never put a secret in a VITE_ variable —
   anything a browser can read, every visitor can read. Keep SKYEE_API_SECRET on a server or in your build machine only. */
import { CFG } from '../config.js';

export const apiEnabled = () => !!CFG.apiBase;
export async function skyeeApi(path, init = {}) {
  if (!CFG.apiBase) throw new Error('Skyee API is not configured (set VITE_SKYEE_API_BASE in .env).');
  const headers = new Headers(init.headers || {});
  if (CFG.apiKey) headers.set('X-Skyee-Key', CFG.apiKey);
  const res = await fetch(CFG.apiBase.replace(/\/$/, '') + '/' + String(path).replace(/^\//, ''), { ...init, headers });
  if (!res.ok) throw new Error('Skyee API ' + res.status);
  return res.headers.get('content-type') && /json/.test(res.headers.get('content-type')) ? res.json() : res.text();
}
