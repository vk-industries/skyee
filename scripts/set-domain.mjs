#!/usr/bin/env node
/* Usage: node scripts/set-domain.mjs https://your-domain.com
   Writes VITE_WEBSITE into .env (the only place the address lives) and rebuilds sitemap.xml, robots.txt and the SEO pages. */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { root } from './env.mjs';
const next = (process.argv[2] || '').replace(/\/+$/, '');
if (!/^https?:\/\/[a-z0-9.-]+(:\d+)?$/i.test(next)) { console.error('Give a full URL, e.g. node scripts/set-domain.mjs https://skicons.com'); process.exit(1); }
const f = join(root, '.env');
let txt = existsSync(f) ? readFileSync(f, 'utf8') : readFileSync(join(root, '.env.example'), 'utf8');
txt = /^VITE_WEBSITE=.*$/m.test(txt) ? txt.replace(/^VITE_WEBSITE=.*$/m, `VITE_WEBSITE=${next}`) : txt + `\nVITE_WEBSITE=${next}\n`;
writeFileSync(f, txt);
execFileSync('node', [join(root, 'scripts/build-icons.mjs')], { stdio: 'inherit' });
console.log('✔ VITE_WEBSITE set to', next, '(in .env)');
