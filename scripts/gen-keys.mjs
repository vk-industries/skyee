/* Creates a Skyee API key + secret pair.   node scripts/gen-keys.mjs            → prints them
                                              node scripts/gen-keys.mjs --write    → also saves them to .env.local (never commit that file)
   KEY    (skyee_pk_…) is public: it goes into VITE_SKYEE_API_KEY.
   SECRET (skyee_sk_…) is private: it goes into SKYEE_API_SECRET and is used only by build scripts / your server. */
import { randomBytes } from 'node:crypto';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { root } from './env.mjs';
const key = 'skyee_pk_' + randomBytes(12).toString('hex');
const secret = 'skyee_sk_' + randomBytes(24).toString('hex');
console.log('\nVITE_SKYEE_API_KEY=' + key + '\nSKYEE_API_SECRET=' + secret + '\n');
if (process.argv.includes('--write')) {
  const f = join(root, '.env.local');
  if (existsSync(f) && /SKYEE_API_SECRET=/.test(readFileSync(f, 'utf8'))) console.log('.env.local already has a secret — not overwritten.');
  else { appendFileSync(f, '\nVITE_SKYEE_API_KEY=' + key + '\nSKYEE_API_SECRET=' + secret + '\n'); console.log('Saved to .env.local (this file is git-ignored).'); }
} else console.log('Copy the two lines into .env.local, or run again with --write.');
console.log('Never put the secret in a VITE_ variable and never commit it.');
