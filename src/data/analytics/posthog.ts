/**
 * POSTHOG: receives the events of every shopper, so the numbers aren't limited to one device.
 * Plain HTTP instead of the SDK: one endpoint is all we need. The key is public and can only write.
 * https://posthog.com/docs/api/capture
 */
import { env } from '@/config/env';
import { fetchJson } from '@/lib/api';

import type { StoredEvent } from './events';

export function toPostHog({ id, type, visitorId, at, ...properties }: StoredEvent, apiKey: string) {
  return {
    api_key: apiKey,
    event: type,
    distinct_id: visitorId,
    timestamp: new Date(at).toISOString(),
    // Guests stay anonymous: no person profile, and no location derived from their IP
    properties: {
      ...properties,
      $insert_id: id,
      $process_person_profile: false,
      $geoip_disable: true,
      app_env: env.appEnv,
    },
  };
}

export async function sendToPostHog(event: StoredEvent) {
  if (!env.posthogKey) return;
  await fetchJson(`${env.posthogHost}/i/v0/e/`, {
    method: 'POST',
    body: toPostHog(event, env.posthogKey),
    keepalive: true, // the last event of a visit is sent while the page closes
  });
}
