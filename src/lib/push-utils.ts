/** VAPID keys are base64url strings; PushManager.subscribe() needs the raw bytes. */
export function base64UrlToBytes(base64Url: string): Uint8Array<ArrayBuffer> {
  const padded = `${base64Url}${'='.repeat((4 - (base64Url.length % 4)) % 4)}`;
  const base64 = padded.replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  const bytes = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

/** Notification payloads carry a route in `data.url`; only in-app paths are followed. */
export const safeRoute = (url: unknown): string | null =>
  typeof url === 'string' && url.startsWith('/') && !url.startsWith('//') ? url : null;
