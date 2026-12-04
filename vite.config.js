import { readFileSync } from 'node:fs';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { loadEnv as readEnv, validate } from './scripts/env.mjs';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

// Output goes to "build/" (not "dist/") because public/dist/ holds the icon library files (CDN files) that must be served as-is.
export default defineConfig(({ mode }) => {
  const { errors } = validate(readEnv(mode));
  if (errors.length) throw new Error('Invalid .env — run "npm run check-env" for details:\n - ' + errors.join('\n - '));
  void loadEnv; // Vite loads .env / .env.local / .env.[mode] itself; only VITE_* values reach the browser.
  return {
    plugins: [react()],
    define: { 'import.meta.env.VITE_APP_VERSION': JSON.stringify(pkg.version) },
    build: { outDir: 'build', assetsDir: 'static', emptyOutDir: true, sourcemap: false },
    server: { port: 5173, open: false },
  };
});
