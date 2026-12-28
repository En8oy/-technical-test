import { z } from 'zod';

import { env } from '@/config/env';
import { ApiError, fetchJsonWithHeaders, type ApiOptions } from '@/lib/api';

import { activeFilters, toPage, type Adapter, type ListQuery } from './types';

export type SupabaseConfig = {
  /** table (or view) name; its columns must match the resource's field names */
  table: string;
};

/**
 * Supabase implementation over its REST API (PostgREST): no SDK, no extra bundle.
 * - Needs EXPO_PUBLIC_SUPABASE_URL + EXPO_PUBLIC_SUPABASE_ANON_KEY.
 * - The anon key is public: enable Row Level Security on every table.
 * - Requests use the anon role. For per-user data, send the user's access token instead
 *   (Authorization header below) once you add Supabase Auth.
 * Docs: https://supabase.com/docs/guides/api
 */
export function createSupabaseAdapter<T extends { id: string }, Input>(
  config: SupabaseConfig,
  schema: z.ZodType<T>,
  searchFields: (keyof T & string)[],
): Adapter<T, Input> {
  const rows = z.array(schema);

  const request = <S extends z.ZodType>(query: string, options: ApiOptions<S> = {}) => {
    if (!env.supabaseUrl || !env.supabaseAnonKey) throw new ApiError('errors.supabaseMissing');
    return fetchJsonWithHeaders(`${env.supabaseUrl.replace(/\/$/, '')}/rest/v1/${config.table}?${query}`, {
      ...options,
      headers: {
        apikey: env.supabaseAnonKey,
        Authorization: `Bearer ${env.supabaseAnonKey}`,
        ...options.headers,
      },
    });
  };

  // PostgREST values inside or=(...) / in.(...) must not contain reserved characters
  const clean = (v: string | number) => String(v).replace(/[,()*]/g, ' ');

  return {
    async list(query: ListQuery) {
      const params = new URLSearchParams({ select: '*' });
      if (query.search && searchFields.length)
        params.set('or', `(${searchFields.map((f) => `${f}.ilike.*${clean(query.search!)}*`).join(',')})`);
      for (const [field, value] of activeFilters(query.filters))
        params.set(field, Array.isArray(value) ? `in.(${value.map(clean).join(',')})` : `eq.${value}`);
      if (query.sort) params.set('order', `${query.sort.field}.${query.sort.dir}`);
      params.set('offset', String((query.page - 1) * query.pageSize));
      params.set('limit', String(query.pageSize));

      const { data, headers } = await request(params.toString(), { schema: rows, headers: { Prefer: 'count=exact' } });
      // Content-Range: "0-11/42" → total 42
      const total = Number(headers.get('content-range')?.split('/')[1]) || data.length;
      return toPage(data, total, query);
    },
    async get(id) {
      const { data } = await request(`select=*&id=eq.${encodeURIComponent(id)}&limit=1`, { schema: rows });
      return data[0];
    },
    async create(input) {
      const { data } = await request('select=*', {
        method: 'POST',
        body: input,
        schema: rows,
        headers: { Prefer: 'return=representation' },
      });
      return data[0];
    },
    async update(id, input) {
      const { data } = await request(`select=*&id=eq.${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: input,
        schema: rows,
        headers: { Prefer: 'return=representation' },
      });
      if (!data[0]) throw new ApiError('errors.server', 404);
      return data[0];
    },
    async remove(id) {
      await request(`id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' });
    },
  };
}
