import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { AppError } from '@/lib/errors';
import { logger } from '@/lib/logger';
import { safeRoute } from '@/lib/push-utils';
import type { LocalNotification, PushPermission, PushRegistration, PushSupport } from '@/lib/push.types';

/** iOS/Android push via expo-notifications (web: push.web.ts). */

// Show notifications while the app is in the foreground too.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

/** EAS project id (EAS_PROJECT_ID in .env → app.config.ts `extra.eas.projectId`). */
const projectId: string | undefined = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;

export function pushSupport(): PushSupport {
  return projectId ? 'available' : 'local-only';
}

export async function getPermission(): Promise<PushPermission> {
  const { status } = await Notifications.getPermissionsAsync();
  return status === 'granted' ? 'granted' : status === 'denied' ? 'denied' : 'default';
}

async function ensurePermission() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      // eslint-disable-next-line import/namespace -- re-exported via `export *` from a .types file; the plugin can't follow it (tsc does)
      importance: Notifications.AndroidImportance.MAX,
    });
  }
  if ((await getPermission()) === 'granted') return;
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') throw new AppError('push.errors.denied');
}

/**
 * Asks for permission and returns what the backend needs to reach this device.
 * null = permission granted but no remote push (no EAS project id, or Expo Go on Android).
 */
export async function subscribe(): Promise<PushRegistration | null> {
  await ensurePermission();
  if (!projectId) {
    logger.warn('Push: EAS_PROJECT_ID is not set → local notifications only');
    return null;
  }
  try {
    const { data } = await Notifications.getExpoPushTokenAsync({ projectId });
    return { platform: Platform.OS === 'ios' ? 'ios' : 'android', token: data };
  } catch (error) {
    logger.warn('Push: no Expo push token (Expo Go on Android needs a development build)', error);
    return null;
  }
}

export async function unsubscribe() {
  await Notifications.unregisterForNotificationsAsync().catch((error) => logger.warn('Push: unregister failed', error));
}

export async function showLocalNotification({ title, body, url }: LocalNotification) {
  await ensurePermission();
  await Notifications.scheduleNotificationAsync({ content: { title, body, data: { url } }, trigger: null });
}

/** Calls `onRoute` with the notification's in-app route when the user taps it (also on cold start). */
export function addNotificationTapListener(onRoute: (route: string) => void) {
  const handle = (response: Notifications.NotificationResponse | null) => {
    const route = safeRoute(response?.notification.request.content.data?.url);
    if (!route) return;
    onRoute(route);
    Notifications.clearLastNotificationResponse();
  };
  handle(Notifications.getLastNotificationResponse());
  const subscription = Notifications.addNotificationResponseReceivedListener(handle);
  return () => subscription.remove();
}
