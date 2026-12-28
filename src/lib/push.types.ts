/**
 * Shared push types. Platform code: src/lib/push.ts (iOS/Android, expo-notifications)
 * and src/lib/push.web.ts (Web Push API + public/sw.js). Both export the same API.
 */

/** 'available' = remote push works · 'local-only' = keys missing (local notifications only) · 'unsupported' */
export type PushSupport = 'available' | 'local-only' | 'unsupported';

export type PushPermission = 'granted' | 'denied' | 'default';

/** What the backend stores to reach this device (POST /push/devices). */
export type PushRegistration =
  | { platform: 'ios' | 'android'; token: string } // Expo push token → Expo Push Service
  | { platform: 'web'; subscription: PushSubscriptionJSON }; // → web-push with the VAPID private key

export type LocalNotification = { title: string; body: string; /** route opened on tap */ url?: string };
