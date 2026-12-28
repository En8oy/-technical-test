import { normalize } from '@/lib/format';
import { storage } from '@/lib/storage';

import { activeFilters, toPage, type Adapter, type ListQuery } from './types';

export type MockConfig<T extends { id: string }, Input> = {
  /** persisted under this key (localStorage / AsyncStorage), so CRUD survives reloads */
  storageKey: string;
  /** initial rows, used the first time (or after `storage.remove(storageKey)`) */
  seed: () => T[];
  /** builds a full row from form input (`existing` is set on update) */
  build: (input: Input, existing?: T, id?: string) => T;
  /** simulated network latency, ms */
  latencyMs?: number;
};

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));
const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

/**
 * In-device implementation: search, filters, sort and pagination done in memory,
 * same contract as the real backends. Good for demos and offline development.
 */
export function createMockAdapter<T extends { id: string }, Input>(
  config: MockConfig<T, Input>,
  searchFields: (keyof T & string)[],
): Adapter<T, Input> {
  const { storageKey, seed, build, latencyMs = 400 } = config;
  let rows: T[] | null = null;

  const load = async () => {
    if (!rows) rows = (await storage.get<T[] | null>(storageKey, null)) ?? seed();
    return rows;
  };
  const save = async (next: T[]) => {
    rows = next;
    await storage.set(storageKey, next);
  };

  return {
    async list(query: ListQuery) {
      await delay(latencyMs);
      let result = [...(await load())];
      const q = query.search ? normalize(query.search) : '';
      if (q)
        result = result.filter((row) => normalize(searchFields.map((f) => String(row[f] ?? '')).join(' ')).includes(q));
      for (const [field, value] of activeFilters(query.filters)) {
        const get = (row: T) => (row as Record<string, unknown>)[field];
        result = Array.isArray(value)
          ? result.filter((row) => value.map(String).includes(String(get(row))))
          : result.filter((row) => get(row) === value);
      }
      if (query.sort) {
        const { field, dir } = query.sort;
        const sign = dir === 'asc' ? 1 : -1;
        result.sort((a, b) => {
          const x = (a as Record<string, unknown>)[field];
          const y = (b as Record<string, unknown>)[field];
          if (typeof x === 'number' && typeof y === 'number') return (x - y) * sign;
          return String(x ?? '').localeCompare(String(y ?? '')) * sign;
        });
      }
      const start = (query.page - 1) * query.pageSize;
      return toPage(result.slice(start, start + query.pageSize), result.length, query);
    },
    async get(id) {
      await delay(latencyMs);
      return (await load()).find((row) => row.id === id);
    },
    async create(input) {
      await delay(latencyMs);
      const row = build(input, undefined, newId());
      await save([row, ...(await load())]);
      return row;
    },
    async update(id, input) {
      await delay(latencyMs);
      const all = await load();
      const existing = all.find((row) => row.id === id);
      if (!existing) throw new Error(`Not found: ${id}`);
      const row = build({ ...input } as Input, existing);
      await save(all.map((r) => (r.id === id ? row : r)));
      return row;
    },
    async remove(id) {
      await delay(latencyMs);
      await save((await load()).filter((row) => row.id !== id));
    },
  };
}
