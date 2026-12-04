/* Safe localStorage wrapper (keys are prefixed "sky."). Falls back to memory when storage is blocked. */
const mem = {};
export const store = {
  get(k, d) { try { const v = localStorage.getItem('sky.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return k in mem ? mem[k] : d; } },
  set(k, v) { mem[k] = v; try { localStorage.setItem('sky.' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  remove(k) { delete mem[k]; try { localStorage.removeItem('sky.' + k); } catch (e) { /* ignore */ } },
};

/** Tiny external store: subscribe/emit + a React hook. */
export function createEmitter() {
  const subs = new Set();
  return { subscribe(f) { subs.add(f); return () => subs.delete(f); }, emit() { subs.forEach((f) => f()); } };
}
