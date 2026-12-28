import { env } from '@/config/env';
import { AppError } from '@/lib/errors';
import { base64UrlToBytes, safeRoute } from '@/lib/push-utils';
import type { LocalNotification, PushPermission, PushRegistration, PushSupport } from '@/lib/push.types';

/** Web push via the Push API + public/sw.js (iOS/Android: push.ts). */

const ICON = '/icons/icon-192.png';
const hasNotifications = () =>
  typeof window !== 'undefined' && 'Notification' in window && 'serviceWorker' in navigator;

export function pushSupport(): PushSupport {
  if (!hasNotifications()) return 'unsupported';
  return 'PushManager' in window && env.vapidPublicKey ? 'available' : 'local-only';
}

export async function getPermission(): Promise<PushPermission> {
  return hasNotifications() ? Notification.permission : 'denied';
}

async function ensurePermission() {
  if (!hasNotifications()) throw new AppError('push.errors.unsupported');
  const permission =
    Notification.permission === 'default' ? await Notification.requestPermission() : Notification.permission;
  if (permission !== 'granted') throw new AppError('push.errors.denied');
}

/** Asks for permission and returns the push subscription (null = local notifications only, no VAPID key). */
export async function subscribe(): Promise<PushRegistration | null> {
  await ensurePermission();
  if (pushSupport() !== 'available') return null;
  const registration = await navigator.serviceWorker.ready;
  const subscription =
    (await registration.pushManager.getSubscription()) ??
    (await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: base64UrlToBytes(env.vapidPublicKey),
    }));
  return { platform: 'web', subscription: subscription.toJSON() };
}

export async function unsubscribe() {
  const registration = await navigator.serviceWorker?.getRegistration();
  const subscription = await registration?.pushManager.getSubscription();
  await subscription?.unsubscribe();
}

export async function showLocalNotification({ title, body, url }: LocalNotification) {
  await ensurePermission();
  const registration = await navigator.serviceWorker.getRegistration();
  if (registration) {
    await registration.showNotification(title, { body, icon: ICON, badge: ICON, data: { url } });
  } else {
    new Notification(title, { body, icon: ICON }); // no service worker yet: plain notification, no tap routing
  }
}

/** Taps are handled by sw.js, which messages the open tab with the route to show. */
export function addNotificationTapListener(onRoute: (route: string) => void) {
  if (!hasNotifications()) return () => {};
  const onMessage = (event: MessageEvent) => {
    const route = event.data?.type === 'notification-click' ? safeRoute(event.data.url) : null;
    if (route) onRoute(route);
  };
  navigator.serviceWorker.addEventListener('message', onMessage);
  return () => navigator.serviceWorker.removeEventListener('message', onMessage);
}
