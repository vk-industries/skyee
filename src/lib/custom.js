/* "My icons": icons created in the Studio, saved in this browser (localStorage). No server. */
import { useSyncExternalStore } from 'react';
import { SkyeeIcons } from './skyee-icons.js';
import { store, createEmitter } from './store.js';
import { toast } from './toast.jsx';
import { zip } from './files.js';
import { maskRule } from './code.js';

let map = store.get('custom', {});
const em = createEmitter();
let version = 0;
function persist() { const ok = store.set('custom', map); version++; em.emit(); return ok; }

export const custom = {
  all: () => map,
  names: () => Object.keys(map).sort(),
  count: () => Object.keys(map).length,
  get: (n) => map[n],
  /** entry: { markup, category, tags, doc } → registers the icon so `sky-icon-NAME` works immediately */
  save(name, entry) {
    const clean = SkyeeIcons.register(name, entry.markup, { category: entry.category || 'custom', tags: entry.tags || '' });
    map = { ...map, [name]: { markup: clean, category: entry.category || 'custom', tags: entry.tags || '', doc: entry.doc || null, updated: Date.now() } };
    if (!persist()) toast('Saved for this session only — your browser blocked storage.', 'warning', { title: 'Storage unavailable' });
    return clean;
  },
  remove(name) { const { [name]: _gone, ...rest } = map; map = rest; SkyeeIcons.unregister(name); persist(); },
  rename(oldName, newName) { const e = map[oldName]; if (!e) return; custom.remove(oldName); custom.save(newName, e); },
  /** Re-register everything saved earlier. Bad entries are skipped, never crash the app. */
  load() {
    let bad = 0; const next = { ...map };
    Object.keys(map).forEach((n) => { try { SkyeeIcons.register(n, map[n].markup, { category: map[n].category, tags: map[n].tags }); } catch (e) { bad++; delete next[n]; } });
    if (bad) { map = next; persist(); toast(`${bad} saved icon(s) were damaged and were removed.`, 'warning'); }
  },
  css: () => Object.keys(map).sort().map((n) => maskRule(n, map[n].markup)).join('\n'),
  svgFile: (markup, size) => SkyeeIcons.svg(null, { markup, size: size || 24 }) + '\n',
  /** Bundle every saved icon: SVG files, CSS, sprite and JSON (re-importable). */
  bundle() {
    const names = custom.names(), files = [];
    names.forEach((n) => files.push({ name: `svg/${n}.svg`, data: custom.svgFile(map[n].markup) }));
    files.push({ name: 'my-icons.css', data: '/* Requires dist/skyee-icons.css (base .sky-icon class) */\n' + custom.css() + '\n' });
    files.push({ name: 'my-icons-sprite.svg', data: '<svg xmlns="http://www.w3.org/2000/svg" style="display:none">\n' + names.map((n) => `<symbol id="sky-icon-${n}" viewBox="0 0 24 24">${map[n].markup}</symbol>`).join('\n') + '\n</svg>\n' });
    files.push({ name: 'my-icons.json', data: JSON.stringify({ format: 'skyee-icons-set', version: 1, icons: map }, null, 1) });
    return zip(files);
  },
  /** Import a "my-icons.json" produced by bundle(); returns how many were added. */
  importJson(text) {
    let data; try { data = JSON.parse(text); } catch (e) { throw new Error('That file is not valid JSON.'); }
    if (!data || data.format !== 'skyee-icons-set' || typeof data.icons !== 'object') throw new Error('This is not a Skyee set file.');
    let n = 0;
    Object.keys(data.icons).forEach((name) => {
      const e = data.icons[name]; if (!e || typeof e.markup !== 'string') return;
      let final = name; if (SkyeeIcons.isBuiltin(final)) final += '-custom';
      try { custom.save(final, e); n++; } catch (err) { /* skip invalid */ }
    });
    return n;
  },
};

/** Re-renders the component whenever "My icons" change. Returns a version number. */
export function useCustomVersion() { return useSyncExternalStore(em.subscribe, () => version); }
/** All icons (built-in + custom), refreshed when custom icons change. */
export function useIcons() { useCustomVersion(); return SkyeeIcons.list(); }
