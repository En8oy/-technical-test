import { env } from '@/config/env';
import { api } from '@/lib/api';
import { logger } from '@/lib/logger';
import type { PushRegistration } from '@/lib/push.types';
import { storage } from '@/lib/storage';

/**
 * PUSH SERVICE: tells the backend how to reach this device.
 *
 * Backend contract (implement on the server):
 *   POST   /push/devices  body: PushRegistration   → store it for the signed-in user
 *   DELETE /push/devices  body: PushRegistration   → forget it
 * Sending:
 *   - ios/android: Expo Push Service with `token` (https://exp.host/--/api/v2/push/send)
 *   - web: `web-push` with `subscription` + the VAPID private key
 *   Payload for both: { title, body, data/url: '/route/to/open' } (see public/sw.js).
 *
 * Mock mode keeps the registration locally so the flow can be demoed without a server.
 */
const KEY = 'push.registration';

export async function registerPushDevice(registration: PushRegistration) {
  if (env.useMocks) {
    await storage.set(KEY, registration);
    logger.info('[mock] push device registered', registration);
    return;
  }
  await api('/push/devices', { method: 'POST', body: registration });
  await storage.set(KEY, registration);
}

export async function unregisterPushDevice() {
  const registration = await storage.get<PushRegistration | null>(KEY, null);
  await storage.remove(KEY);
  if (!registration || env.useMocks) return;
  await api('/push/devices', { method: 'DELETE', body: registration });
}
