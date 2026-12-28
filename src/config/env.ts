/**
 * ENVIRONMENT CONFIG: every env var is read and validated HERE, nowhere else.
 *
 * - Only `EXPO_PUBLIC_*` vars reach the app, and they are inlined at BUILD time
 *   (public: never put secrets here).
 * - Expo only inlines `process.env.EXPO_PUBLIC_X` written with dot notation:
 *   no destructuring, no process.env['X'].
 * - Define them in `.env` (see `.env.example`); `.env.local` overrides and is git-ignored.
 * - On Vercel: set them in the project settings, the build runs there on every push.
 */
import { z } from 'zod';

const schema = z.object({
  /** 'development' | 'preview' | 'production' (informational) */
  appEnv: z.enum(['development', 'preview', 'production']).default('development'),
  /** Base URL for api(). Public catalog API, no credentials needed. */
  apiUrl: z.url().default('https://www.cyberpuerta.mx/api-internal/hiring'),
  /** PostHog project token (phc_…): public, write-only. Empty = analytics stay on the device. */
  posthogKey: z.string().startsWith('phc_').optional().catch(undefined), // a typo must not take the store down
  posthogHost: z.url().default('https://us.i.posthog.com').catch('https://us.i.posthog.com'),
});

const parsed = schema.safeParse({
  appEnv: process.env.EXPO_PUBLIC_APP_ENV || undefined,
  apiUrl: process.env.EXPO_PUBLIC_API_URL || undefined,
  posthogKey: process.env.EXPO_PUBLIC_POSTHOG_KEY || undefined,
  posthogHost: process.env.EXPO_PUBLIC_POSTHOG_HOST || undefined,
});

if (!parsed.success) {
  // Fail loudly in dev with a readable message instead of undefined behaviour later.
  throw new Error(`Invalid environment variables:\n${z.prettifyError(parsed.error)}`);
}

export const env = parsed.data;
export const isProd = env.appEnv === 'production';
