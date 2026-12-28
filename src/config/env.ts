/**
 * ENVIRONMENT CONFIG: every env var is read and validated HERE, nowhere else.
 *
 * - Only `EXPO_PUBLIC_*` vars reach the app, and they are inlined at BUILD time
 *   (public: never put secrets here).
 * - Expo only inlines `process.env.EXPO_PUBLIC_X` written with dot notation:
 *   no destructuring, no process.env['X'].
 * - Define them in `.env` (see `.env.example`); `.env.local` overrides and is git-ignored.
 * - On Vercel: we build locally (`npm run deploy`), so local `.env` values are used.
 */
import { z } from 'zod';

const schema = z.object({
  /** 'development' | 'preview' | 'production' (informational) */
  appEnv: z.enum(['development', 'preview', 'production']).default('development'),
  /** Base URL for fetchJson/api(): empty = use the local mock data */
  apiUrl: z.union([z.url(), z.literal('')]).default(''),
  /** Use mock services (src/data/*) instead of the real API */
  useMocks: z.boolean().default(true),
  /** Web push: VAPID PUBLIC key (base64url). Empty = web shows local notifications only. */
  vapidPublicKey: z.string().default(''),
  /**
   * Where repositories (src/data/repository) read/write: 'mock' (in-device storage),
   * 'rest' (env.apiUrl) or 'supabase'. Default: 'mock' when useMocks, else 'rest'.
   */
  dataSource: z.enum(['mock', 'rest', 'supabase']).optional(),
  /** Supabase project URL, e.g. https://xyz.supabase.co */
  supabaseUrl: z.union([z.url(), z.literal('')]).default(''),
  /** Supabase anon/publishable key: public by design, protect data with Row Level Security */
  supabaseAnonKey: z.string().default(''),
});

const parsed = schema.safeParse({
  appEnv: process.env.EXPO_PUBLIC_APP_ENV || undefined,
  apiUrl: process.env.EXPO_PUBLIC_API_URL || undefined,
  useMocks: process.env.EXPO_PUBLIC_USE_MOCKS ? process.env.EXPO_PUBLIC_USE_MOCKS === 'true' : undefined,
  vapidPublicKey: process.env.EXPO_PUBLIC_VAPID_PUBLIC_KEY || undefined,
  dataSource: process.env.EXPO_PUBLIC_DATA_SOURCE || undefined,
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL || undefined,
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || undefined,
});

if (!parsed.success) {
  // Fail loudly in dev with a readable message instead of undefined behaviour later.
  throw new Error(`Invalid environment variables:\n${z.prettifyError(parsed.error)}`);
}

export const env = {
  ...parsed.data,
  dataSource: parsed.data.dataSource ?? (parsed.data.useMocks ? 'mock' : 'rest'),
} as const;
export const isProd = env.appEnv === 'production';
