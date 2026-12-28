import { z } from 'zod';

import { api, ApiError } from '@/lib/api';

import { activeFilters, toPage, type Adapter, type ListQuery } from './types';

export type RestConfig = {
  /** collection path relative to env.apiUrl, e.g. '/items' */
  path: string;
};

/**
 * REST implementation. Expected API contract (adapt here if yours differs):
 *   GET    {path}?q=&page=&pageSize=&sort=field:asc&<field>=<v>[,<v>]  →  { items: T[], total: number }
 *   GET    {path}/{id}   → T            (404 = not found)
 *   POST   {path}        → T            body: Input
 *   PATCH  {path}/{id}   → T            body: Partial<Input>
 *   DELETE {path}/{id}   → 204
 * Every response is validated with the resource's Zod schema.
 */
export function createRestAdapter<T extends { id: string }, Input>(
  config: RestConfig,
  schema: z.ZodType<T>,
): Adapter<T, Input> {
  const { path } = config;
  const pageSchema = z.object({ items: z.array(schema), total: z.number() });

  return {
    async list(query: ListQuery) {
      const params = new URLSearchParams({ page: String(query.page), pageSize: String(query.pageSize) });
      if (query.search) params.set('q', query.search);
      if (query.sort) params.set('sort', `${query.sort.field}:${query.sort.dir}`);
      for (const [field, value] of activeFilters(query.filters))
        params.set(field, Array.isArray(value) ? value.join(',') : String(value));
      const { items, total } = await api(`${path}?${params}`, { schema: pageSchema });
      return toPage(items, total, query);
    },
    async get(id) {
      try {
        return await api(`${path}/${encodeURIComponent(id)}`, { schema });
      } catch (e) {
        if (e instanceof ApiError && e.status === 404) return undefined;
        throw e;
      }
    },
    create: (input) => api(path, { method: 'POST', body: input, schema }),
    update: (id, input) => api(`${path}/${encodeURIComponent(id)}`, { method: 'PATCH', body: input, schema }),
    async remove(id) {
      await api(`${path}/${encodeURIComponent(id)}`, { method: 'DELETE' });
    },
  };
}
