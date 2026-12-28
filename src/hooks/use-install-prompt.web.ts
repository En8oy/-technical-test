import { useSyncExternalStore } from 'react';

import { storage } from '@/lib/storage';

import type { InstallDevice, InstallPrompt } from './use-install-prompt';

/** Chromium's install event (not in the DOM typings yet). */
type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

/** `installed` is undefined until storage is read, so the button doesn't flash for people who have the app */
type State = { deferred: BeforeInstallPromptEvent | null; installed: boolean | undefined };

/** Browsers don't tell a normal tab that the app is installed: we remember it */
const INSTALLED_KEY = 'pwa.installed';

/** Already running as an installed app (the second check is Safari on iOS) */
const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

function detectDevice(): InstallDevice {
  const { userAgent, maxTouchPoints } = navigator;
  if (/android/i.test(userAgent)) return 'android';
  // iPadOS identifies itself as a Mac, but Macs have no touch screen
  if (/iphone|ipad|ipod/i.test(userAgent) || (/macintosh/i.test(userAgent) && maxTouchPoints > 1)) return 'ios';
  return 'desktop';
}

let state: State = { deferred: null, installed: isStandalone() || undefined };
const listeners = new Set<() => void>();
const setState = (next: State) => {
  state = next;
  listeners.forEach((listener) => listener());
};

// Listen from startup, not from a component: the event fires once and may arrive before any screen is mounted
window.addEventListener('beforeinstallprompt', (e) => {
  storage.set(INSTALLED_KEY, false); // only offered when it isn't installed, so it's also how we notice an uninstall
  e.preventDefault(); // keep the event to show our own button instead of the mini-infobar
  setState({ deferred: e as BeforeInstallPromptEvent, installed: false });
});
window.addEventListener('appinstalled', () => {
  storage.set(INSTALLED_KEY, true);
  setState({ deferred: null, installed: true });
});
storage.get(INSTALLED_KEY, false).then((installed) => {
  if (state.installed === undefined) setState({ ...state, installed });
});

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

async function install() {
  const { deferred } = state;
  if (!deferred) return false;
  setState({ ...state, deferred: null }); // each event can only be used once
  await deferred.prompt();
  return (await deferred.userChoice).outcome === 'accepted';
}

/**
 * PWA install state. Chrome and Edge offer their own dialog (`canInstall`). Safari and Firefox don't:
 * there `available` is true and the UI explains the manual steps for `device`.
 */
export function useInstallPrompt(): InstallPrompt {
  const { deferred, installed } = useSyncExternalStore(subscribe, () => state);
  return { available: installed === false, canInstall: !!deferred, device: detectDevice(), install };
}
