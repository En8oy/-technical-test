import { createRepository } from '@/data/repository';
import { z } from 'zod';

type Row = { id: string; name: string; group: string; price: number };
const schema = z.object({ id: z.string(), name: z.string(), group: z.string(), price: z.number() });

const makeRepo = () =>
  createRepository<Row, Omit<Row, 'id'>>(
    {
      schema,
      searchFields: ['name'],
      mock: {
        storageKey: `test.rows.${Math.random()}`,
        latencyMs: 0,
        seed: () => [
          { id: '1', name: 'Apple', group: 'fruit', price: 3 },
          { id: '2', name: 'Banana', group: 'fruit', price: 1 },
          { id: '3', name: 'Carrot', group: 'veg', price: 2 },
        ],
        build: (input, existing, id) => ({ ...(existing ?? { id: id! }), ...input }) as Row,
      },
      rest: { path: '/rows' },
      supabase: { table: 'rows' },
    },
    'mock',
  );

describe('mock repository', () => {
  it('searches accent/case-insensitively, filters, sorts and paginates', async () => {
    const repo = makeRepo();
    expect((await repo.list({ search: 'APP', page: 1, pageSize: 10 })).items.map((r) => r.id)).toEqual(['1']);
    expect((await repo.list({ filters: { group: 'fruit' }, page: 1, pageSize: 10 })).total).toBe(2);
    expect((await repo.list({ filters: { id: ['1', '3'] }, page: 1, pageSize: 10 })).total).toBe(2);
    const sorted = await repo.list({ sort: { field: 'price', dir: 'asc' }, page: 1, pageSize: 2 });
    expect(sorted.items.map((r) => r.id)).toEqual(['2', '3']);
    expect(sorted.hasMore).toBe(true);
    expect((await repo.list({ page: 2, pageSize: 2 })).hasMore).toBe(false);
  });

  it('creates, updates and removes, notifying subscribers', async () => {
    const repo = makeRepo();
    const listener = jest.fn();
    const unsubscribe = repo.subscribe(listener);

    const created = await repo.create({ name: 'Date', group: 'fruit', price: 5 });
    expect((await repo.get(created.id))?.name).toBe('Date');
    await repo.update(created.id, { price: 7 });
    expect((await repo.get(created.id))?.price).toBe(7);
    await repo.remove(created.id);
    expect(await repo.get(created.id)).toBeUndefined();

    expect(listener).toHaveBeenCalledTimes(3);
    unsubscribe();
  });
});
