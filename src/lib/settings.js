/* Appearance settings: theme (light/dark/system) and font family. The colour palette is fixed (navy / white / black) so the app always matches the logo. */
import { useSyncExternalStore } from 'react';
import { store, createEmitter } from './store.js';

let settings = { theme: 'system', font: 'system', ...store.get('settings', {}) };
const em = createEmitter();
const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

export function applySettings() {
  const root = document.documentElement;
  const dark = settings.theme === 'dark' || (settings.theme === 'system' && mq && mq.matches);
  root.dataset.theme = dark ? 'dark' : 'light';
  root.dataset.font = settings.font;
  const m = document.querySelector('meta[name=theme-color]');
  if (m) m.content = dark ? '#040b19' : '#051329';
}
export function setSetting(k, v) { settings = { ...settings, [k]: v }; store.set('settings', settings); applySettings(); em.emit(); }
export const getSettings = () => settings;
export function useSettings() { return useSyncExternalStore(em.subscribe, getSettings); }
export const isDark = () => document.documentElement.dataset.theme === 'dark';
if (mq) (mq.addEventListener ? mq.addEventListener('change', () => { applySettings(); em.emit(); }) : mq.addListener(applySettings));
applySettings();
