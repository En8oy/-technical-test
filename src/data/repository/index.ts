import type { z } from 'zod';

import { env } from '@/config/env';

import { createMockAdapter, type MockConfig } from './mock';
import { createRestAdapter, type RestConfig } from './rest';
import { createSupabaseAdapter, type SupabaseConfig } from './supabase';
import type { Adapter, Repository } from './types';

export * from './types';

export type RepositoryConfig<T extends { id: string }, Input> = {
  /** validates every row coming from a real backend */
  schema: z.ZodType<T>;
  /** fields matched by ListQuery.search */
  searchFields: (keyof T & string)[];
  mock: MockConfig<T, Input>;
  rest: RestConfig;
  supabase: SupabaseConfig;
};

/**
 * One definition per resource, three interchangeable backends:
 *   export const itemsRepo = createRepository<Item, ItemInput>({ schema, searchFields, mock, rest, supabase });
 * `EXPO_PUBLIC_DATA_SOURCE` (mock | rest | supabase) picks the adapter; screens never change.
 */
export function createRepository<T extends { id: string }, Input>(
  config: RepositoryConfig<T, Input>,
  source: typeof env.dataSource = env.dataSource,
): Repository<T, Input> {
  const adapter: Adapter<T, Input> =
    source === 'supabase'
      ? createSupabaseAdapter(config.supabase, config.schema, config.searchFields)
      : source === 'rest'
        ? createRestAdapter(config.rest, config.schema)
        : createMockAdapter(config.mock, config.searchFields);

  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((l) => l());
  const mutating =
    <A extends unknown[], R>(fn: (...args: A) => Promise<R>) =>
    async (...args: A) => {
      const result = await fn(...args);
      notify();
      return result;
    };

  return {
    list: adapter.list,
    get: adapter.get,
    create: mutating(adapter.create),
    update: mutating(adapter.update),
    remove: mutating(adapter.remove),
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
