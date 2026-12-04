/* Signs the icon manifest so other apps can verify it was published by you.
   Needs SKYEE_API_SECRET (build machine only). Writes public/dist/icons.sig = { sha256, hmac, keyId }. Skips quietly when no secret is set. */
import { createHash, createHmac } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { loadEnv, root } from './env.mjs';
const env = loadEnv(); const f = join(root, 'public/dist/icons.json');
if (!existsSync(f)) process.exit(0);
const body = readFileSync(f);
const sha = createHash('sha256').update(body).digest('hex');
if (!env.SKYEE_API_SECRET) { console.log('  (icons.json not signed — set SKYEE_API_SECRET to sign it)'); process.exit(0); }
writeFileSync(join(root, 'public/dist/icons.sig'), JSON.stringify({ sha256: sha, hmac: createHmac('sha256', env.SKYEE_API_SECRET).update(body).digest('hex'), keyId: env.VITE_SKYEE_API_KEY || null }, null, 1));
console.log('✔ icons.json signed → public/dist/icons.sig');
