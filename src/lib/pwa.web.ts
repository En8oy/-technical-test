import { logger } from '@/lib/logger';

/**
 * Registers public/sw.js (offline app shell + web push). Safe in dev too: the
 * worker only caches content-hashed /_expo/static files and HTML is network-first.
 */
export function registerServiceWorker() {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('/sw.js').catch((error) => logger.error(error, { where: 'registerServiceWorker' }));
}
