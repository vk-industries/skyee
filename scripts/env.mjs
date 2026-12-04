/* Reads .env files exactly like Vite does (.env, .env.local; real environment variables win).
   Shared by the build scripts, check-env and the test harness, so there is ONE definition of the settings. */
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = join(dirname(fileURLToPath(import.meta.url)), '..');

export const SPEC = [
  { key: 'VITE_SITE_NAME', required: true, def: 'Skyee' },
  { key: 'VITE_COMPANY', required: true, def: 'V K INDUSTRIES' },
  { key: 'VITE_WEBSITE', required: true, def: 'https://YOUR-DOMAIN', url: true },
  { key: 'VITE_NPM_PACKAGE', required: true, def: 'skyee-icons', pattern: /^(@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/ },
  { key: 'VITE_TAGLINE', def: 'The open-source icon library, creation studio and installable app for designers & developers.' },
  { key: 'VITE_EMAIL', def: '', pattern: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/ },
  { key: 'VITE_GITHUB', def: '', url: true },
  { key: 'VITE_PLATFORMS', def: '', json: true },
  { key: 'VITE_CDN_BASE', def: '', url: true },
  { key: 'VITE_UI_NPM_PACKAGE', def: 'skyee', pattern: /^(@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/ },
  { key: 'VITE_ADSENSE_CLIENT', def: '', pattern: /^ca-pub-\d{10,20}$/ },
  { key: 'VITE_ADSENSE_SLOT', def: '', pattern: /^\d{6,20}$/ },
  { key: 'VITE_ADSENSE_PREVIEW', def: '', pattern: /^[01]?$/ },
  /* Optional API credentials. The KEY is public (it ships to the browser, like an AdSense id). The SECRET has no VITE_ prefix on purpose:
     it is read only by build scripts on your computer / build server and is never bundled into the website. */
  { key: 'VITE_SKYEE_API_KEY', def: '', pattern: /^[A-Za-z0-9_-]{0,80}$/ },
  { key: 'VITE_SKYEE_API_BASE', def: '', url: true },
  { key: 'SKYEE_API_SECRET', def: '', secret: true, pattern: /^[A-Za-z0-9_-]{0,120}$/ },
];

function parse(text) {
  const out = {};
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim(); if (!line || line[0] === '#') continue;
    const m = line.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/); if (!m) continue;
    let v = m[2].trim();
    if ((v[0] === '"' && v.endsWith('"')) || (v[0] === "'" && v.endsWith("'"))) v = v.slice(1, -1); else v = v.replace(/\s+#.*$/, '');
    out[m[1]] = v;
  }
  return out;
}
export function loadEnv(mode = 'production') {
  const files = ['.env', '.env.local', `.env.${mode}`, `.env.${mode}.local`];
  const env = {};
  for (const f of files) { const p = join(root, f); if (existsSync(p)) Object.assign(env, parse(readFileSync(p, 'utf8'))); }
  for (const s of SPEC) { if (process.env[s.key] !== undefined) env[s.key] = process.env[s.key]; if (env[s.key] === undefined) env[s.key] = s.def; }
  return env;
}
export function validate(env) {
  const errors = [], warnings = [];
  for (const s of SPEC) {
    const v = (env[s.key] || '').trim();
    if (!v) { if (s.required) errors.push(`${s.key} is required but empty.`); continue; }
    if (s.url && !/^https?:\/\/[^\s/$.?#][^\s]*$/i.test(v)) errors.push(`${s.key} must be a full URL starting with http:// or https:// (got "${v}").`);
    if (s.url && /\/$/.test(v) && s.key === 'VITE_WEBSITE') errors.push(`${s.key} must not end with "/" (got "${v}").`);
    if (s.pattern && !s.pattern.test(v)) errors.push(`${s.key} has an invalid value "${v}".`);
    if (s.json) { try { const a = JSON.parse(v); if (!Array.isArray(a) || a.some((x) => !x || !x.name || !/^https?:/.test(x.url || ''))) throw 0; } catch (e) { errors.push(`${s.key} must be a one-line JSON array of {"name","url"[,"description"]} objects.`); } }
  }
  /* a secret must never start with VITE_ — Vite would publish it inside the website */
  for (const f of ['.env', '.env.local', '.env.production']) { const q = join(root, f); if (!existsSync(q)) continue; for (const k of Object.keys(parse(readFileSync(q, 'utf8')))) if (/^VITE_.*(SECRET|PASSWORD|PRIVATE|TOKEN)/i.test(k) && !/^VITE_SKYEE_API_KEY$/.test(k)) errors.push(`${k} in ${f} would be PUBLISHED to every visitor. Rename it without the VITE_ prefix (e.g. SKYEE_API_SECRET).`); }
  if (/YOUR-DOMAIN/.test(env.VITE_WEBSITE || '')) warnings.push('VITE_WEBSITE is still the placeholder. Search engines and link previews need your real address (node scripts/set-domain.mjs https://your-domain.com).');
  if (!env.VITE_EMAIL) warnings.push('VITE_EMAIL is empty: the Contact page and "Send to team" will offer copy/download instead of opening an email.');
  return { errors, warnings };
}
/** Values the browser code sees as import.meta.env (used by the esbuild test harness; Vite does this itself). */
export function browserEnv(env, version) { const o = { MODE: 'production', DEV: false, PROD: true, BASE_URL: '/', VITE_APP_VERSION: version }; for (const s of SPEC) if (!s.secret) o[s.key] = env[s.key]; return o; }
