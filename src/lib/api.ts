/**
 * HTTP CLIENT: every network call goes through here.
 * - JSON in/out, timeout, translated error messages (AppError keys)
 * - optional Zod `schema` to validate the response shape (recommended for real APIs)
 * - `api(path)` prefixes env.apiUrl, so endpoints never hardcode hosts
 */
import type { z } from 'zod';

import { env } from '@/config/env';
import { AppError } from '@/lib/errors';
import { logger } from '@/lib/logger';

export class ApiError extends AppError {
  constructor(
    key: ConstructorParameters<typeof AppError>[0],
    public status?: number,
  ) {
    super(key, status ? { status } : undefined);
    this.name = 'ApiError';
  }
}

/** `body` is any JSON-serializable value (sent with JSON.stringify), not a raw BodyInit. */
type Options<S extends z.ZodType> = Omit<RequestInit, 'body'> & { timeoutMs?: number; schema?: S; body?: unknown };

export type ApiOptions<S extends z.ZodType = z.ZodType<unknown>> = Options<S>;

/** Like fetchJson but also returns the response headers (e.g. pagination totals). */
export async function fetchJsonWithHeaders<S extends z.ZodType = z.ZodType<unknown>>(
  url: string,
  { timeoutMs = 10000, headers, schema, body, ...rest }: Options<S> = {},
): Promise<{ data: z.infer<S>; headers: Headers }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      ...rest,
      body: body === undefined ? undefined : JSON.stringify(body),
      headers: {
        Accept: 'application/json',
        // Only with a body: on a GET it would force a CORS preflight before every request.
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...headers,
      },
      signal: controller.signal,
    });
    if (!res.ok) throw new ApiError('errors.server', res.status);
    // 204 No Content (e.g. DELETE) has no body
    const text = await res.text();
    const json: unknown = text ? JSON.parse(text) : null;
    if (!schema) return { data: json as z.infer<S>, headers: res.headers };
    const parsed = schema.safeParse(json);
    if (!parsed.success) {
      logger.error(parsed.error, { url });
      throw new ApiError('errors.unexpectedResponse');
    }
    return { data: parsed.data, headers: res.headers };
  } catch (e) {
    if (e instanceof ApiError) throw e;
    if ((e as Error).name === 'AbortError') throw new ApiError('errors.timeout');
    throw new ApiError('errors.network');
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchJson<S extends z.ZodType = z.ZodType<unknown>>(
  url: string,
  options?: Options<S>,
): Promise<z.infer<S>> {
  return (await fetchJsonWithHeaders(url, options)).data;
}

/** fetchJson against env.apiUrl: api('/users', { schema: UserList }) */
export function api<S extends z.ZodType = z.ZodType<unknown>>(path: string, options?: Options<S>) {
  return fetchJson<S>(env.apiUrl.replace(/\/$/, '') + path, options);
}
