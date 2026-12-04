#!/usr/bin/env node
/* npm run check-env — validates .env and prints what the app will use. Exit 1 on errors (used before every build). */
import { loadEnv, validate, SPEC } from './env.mjs';
const quiet = process.argv.includes('--quiet');
const env = loadEnv(process.env.NODE_ENV === 'development' ? 'development' : 'production');
const { errors, warnings } = validate(env);
if (!quiet) { console.log('\nSkyee settings (.env)'); for (const s of SPEC) console.log(`  ${s.required ? '●' : '○'} ${s.key.padEnd(18)} ${env[s.key] || '(empty)'}`); console.log('  ● required   ○ optional\n'); }
warnings.forEach((w) => console.log('⚠ ' + w));
if (errors.length) { console.error('\n✖ Fix .env before continuing:\n  - ' + errors.join('\n  - ') + '\n  (see .env.example for what each value means)\n'); process.exit(1); }
if (!quiet) console.log('✔ .env is valid');
