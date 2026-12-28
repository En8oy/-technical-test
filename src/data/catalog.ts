/**
 * CATALOG: loads every product from the API and keeps them in memory.
 * The API can't search, filter or return a single product, so the app needs the whole catalog:
 * the first page is shown as soon as it arrives and the rest load in parallel.
 * Read it from components with `useCatalog()`.
 */
import { z } from 'zod';

import { parseProduct, type Product } from '@/data/product';
import { api } from '@/lib/api';
import { logger } from '@/lib/logger';

/** Maximum page size the API accepts */
const PAGE_SIZE = 100;

export const SIMULATIONS = ['slow', 'empty', 'error'] as const;
/** Test modes offered by the API to exercise the loading, empty and error states */
export type Simulation = (typeof SIMULATIONS)[number];

const pageSchema = z.object({ items: z.array(z.unknown()), meta: z.object({ totalPages: z.number() }) });

type CatalogPage = { products: Product[]; totalPages: number };
export type FetchPage = (page: number, simulate?: Simulation) => Promise<CatalogPage>;

export const fetchCatalogPage: FetchPage = async (page, simulate) => {
  const query = `page=${page}&pageSize=${PAGE_SIZE}${simulate ? `&simulate=${simulate}` : ''}`;
  const { items, meta } = await api(`/catalog?${query}`, { schema: pageSchema });
  const products = items.map(parseProduct).filter((p) => p !== null);
  if (products.length < items.length)
    logger.error(new Error('Invalid catalog items skipped'), { page, skipped: items.length - products.length });
  return { products, totalPages: meta.totalPages };
};

export type CatalogState = {
  products: Product[];
  byId: ReadonlyMap<string, Product>;
  /**
   * loading: nothing to show yet · loadingMore: showing products while others arrive ·
   * ready: everything loaded · partial: showing products but a request failed · error: nothing to show
   */
  status: 'loading' | 'loadingMore' | 'ready' | 'partial' | 'error';
  error?: Error;
};

const toState = (products: Product[], status: CatalogState['status'], error?: Error): CatalogState => {
  const byId = new Map(products.map((p) => [p.id, p]));
  return { products: [...byId.values()], byId, status, error };
};

export function createCatalog(fetchPage: FetchPage) {
  let state = toState([], 'loading');
  let started = false;
  let currentLoad = 0;
  const listeners = new Set<() => void>();

  const setState = (next: CatalogState) => {
    state = next;
    listeners.forEach((listener) => listener());
  };

  /** Loads (or reloads) everything. Products already on screen stay visible meanwhile. */
  async function reload(simulate?: Simulation) {
    started = true;
    const load = ++currentLoad;
    const isStale = () => load !== currentLoad;
    const previous = simulate ? [] : state.products;
    setState(toState(previous, previous.length ? 'loadingMore' : 'loading'));
    try {
      const first = await fetchPage(1, simulate);
      if (isStale()) return;
      const pages = Array.from({ length: Math.max(0, first.totalPages - 1) }, (_, i) => i + 2);
      if (!pages.length) return setState(toState(first.products, 'ready'));
      if (!previous.length) setState(toState(first.products, 'loadingMore'));

      const results = await Promise.allSettled(pages.map((page) => fetchPage(page, simulate)));
      if (isStale()) return;
      const loaded = results.flatMap((r) => (r.status === 'fulfilled' ? r.value.products : []));
      const failed = results.find((r) => r.status === 'rejected');
      const products = [...first.products, ...loaded];
      if (failed) setState(toState([...previous, ...products], 'partial', failed.reason as Error));
      else setState(toState(products, 'ready'));
    } catch (error) {
      if (isStale()) return;
      logger.error(error, { source: 'catalog' });
      setState(toState(previous, previous.length ? 'partial' : 'error', error as Error));
    }
  }

  return {
    getState: () => state,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    /** Loads the catalog once; later calls do nothing. */
    ensureLoaded: () => {
      if (!started) reload();
    },
    reload,
  };
}

export const catalog = createCatalog(fetchCatalogPage);
