/* Notification centre (persisted in localStorage). */
import { useSyncExternalStore } from 'react';
import { store, createEmitter } from './store.js';

let list = store.get('notifs', []);
const em = createEmitter();
const persist = () => { list = [...list]; store.set('notifs', list); em.emit(); };

export const notifs = {
  get: () => list,
  add(n) { list = [{ id: Date.now() + Math.random(), read: false, time: Date.now(), ...n }, ...list].slice(0, 30); store.set('notifs', list); em.emit(); },
  markRead() { list = list.map((n) => ({ ...n, read: true })); persist(); },
  clear() { list = []; persist(); },
  subscribe: em.subscribe,
};
export function useNotifs() { return useSyncExternalStore(notifs.subscribe, notifs.get); }
