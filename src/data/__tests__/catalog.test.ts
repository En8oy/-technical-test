import { createCatalog, type FetchPage } from '@/data/catalog';
import { makeProduct } from '@/test/products';

jest.mock('@/lib/logger', () => ({ logger: { error: jest.fn() } }));

const page = (n: number) => ({ products: [makeProduct({ id: `p${n}` })], totalPages: 3 });

describe('createCatalog', () => {
  it('shows the first page before the rest arrive', async () => {
    const catalog = createCatalog(async (n) => page(n));
    const seen: string[] = [];
    catalog.subscribe(() => seen.push(`${catalog.getState().status}:${catalog.getState().products.length}`));
    await catalog.reload();
    expect(seen).toEqual(['loading:0', 'loadingMore:1', 'ready:3']);
  });

  it('keeps what loaded when a later page fails, and recovers on retry', async () => {
    let fail = true;
    const fetchPage: FetchPage = async (n) => {
      if (fail && n === 3) throw new Error('down');
      return page(n);
    };
    const catalog = createCatalog(fetchPage);
    await catalog.reload();
    expect(catalog.getState()).toMatchObject({ status: 'partial', products: [{ id: 'p1' }, { id: 'p2' }] });
    fail = false;
    await catalog.reload();
    expect(catalog.getState().status).toBe('ready');
    expect(catalog.getState().products).toHaveLength(3);
  });

  it('reports an error when nothing could be loaded', async () => {
    const catalog = createCatalog(async () => Promise.reject(new Error('down')));
    await catalog.reload();
    expect(catalog.getState()).toMatchObject({ status: 'error', products: [] });
  });

  it('ignores the response of an outdated load', async () => {
    let release = () => {};
    const slow = new Promise<void>((resolve) => (release = resolve));
    const catalog = createCatalog(async (n, simulate) => {
      if (simulate) await slow;
      return simulate ? { products: [], totalPages: 0 } : page(n);
    });
    const outdated = catalog.reload('slow');
    await catalog.reload();
    release();
    await outdated;
    expect(catalog.getState().products).toHaveLength(3);
  });
});
