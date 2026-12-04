/* PWA install flow: captures beforeinstallprompt, shows a how-to dialog when the browser has no prompt. */
import { useSyncExternalStore } from 'react';
import { createEmitter } from './store.js';
import { toast } from './toast.jsx';
import { openModal } from './modal.jsx';
import Icon from '../components/Icon.jsx';

let deferred = null;
const em = createEmitter();
export const isStandalone = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
let version = 0;
const bumpV = () => { version++; em.emit(); };

window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; bumpV(); });
window.addEventListener('appinstalled', () => { deferred = null; toast('Skyee is installed. Open it from your home screen or app list.', 'success', { title: 'App installed' }); bumpV(); });

export function useCanInstall() { useSyncExternalStore(em.subscribe, () => version); return !isStandalone(); }

export function install() {
  if (deferred) {
    deferred.prompt();
    return deferred.userChoice.then((r) => { deferred = null; bumpV(); if (r.outcome === 'accepted') toast('Installing…', 'info', { log: false }); });
  }
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  openModal({
    title: 'Install Skyee', size: 'sm',
    content: (
      <div>
        <p>Skyee is a Progressive Web App: it installs like a normal app and works offline.</p>
        <ol className="steps">
          <li>{ios ? 'Tap the Share button in Safari.' : 'Open your browser menu (⋮ or the install icon in the address bar).'}</li>
          <li>{ios ? 'Choose "Add to Home Screen".' : 'Choose "Install app" or "Add to Home screen".'}</li>
          <li>Launch it from your home screen, desktop or app list.</li>
        </ol>
        {location.protocol === 'file:' ? <div className="callout warn"><Icon name="alert-triangle" /><p>Installing needs the site to be hosted over https (or localhost). It cannot be installed from a local file.</p></div> : null}
      </div>
    ),
  });
  return Promise.resolve();
}
