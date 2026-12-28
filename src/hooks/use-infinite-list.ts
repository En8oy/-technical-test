import { useEffect, useRef, useState } from 'react';

import type { ListQuery, Repository } from '@/data/repository';
import { logger } from '@/lib/logger';

type Query = Omit<ListQuery, 'page' | 'pageSize'>;

type State<T> = {
  /** JSON of the query these items belong to: a different key = loading a new list */
  key: string | null;
  items: T[];
  total: number;
  error: Error | undefined;
  loadingMore: boolean;
  refreshing: boolean;
};

/**
 * Paginated list with infinite scroll over any Repository.
 *   const list = useInfiniteList(itemsRepo, { search, filters, sort });
 *   <GridList data={list.items} onEndReached={list.loadMore} onRefresh={list.refresh} … />
 * Refetches when the query changes and after any create/update/remove on the repository.
 */
export function useInfiniteList<T extends { id: string }>(
  repo: Pick<Repository<T, never>, 'list' | 'subscribe'>,
  query: Query,
  pageSize = 12,
) {
  const key = JSON.stringify(query);
  const [state, setState] = useState<State<T>>({
    key: null,
    items: [],
    total: 0,
    error: undefined,
    loadingMore: false,
    refreshing: false,
  });
  // Latest request wins: responses for an older query/request are ignored.
  const requestId = useRef(0);

  const fetchInto = async (page: number, size: number, mode: 'replace' | 'append') => {
    const id = ++requestId.current;
    try {
      const result = await repo.list({ ...query, page, pageSize: size });
      if (id !== requestId.current) return;
      setState((s) => ({
        key,
        items:
          mode === 'append'
            ? [...s.items, ...result.items.filter((i) => !s.items.some((x) => x.id === i.id))]
            : result.items,
        total: result.total,
        error: undefined,
        loadingMore: false,
        refreshing: false,
      }));
    } catch (error) {
      if (id !== requestId.current) return;
      logger.error(error, { hook: 'useInfiniteList' });
      setState((s) => ({ ...s, key, error: error as Error, loadingMore: false, refreshing: false }));
    }
  };

  // Load the first page when the query changes (sync with an external system: the backend).
  useEffect(() => {
    fetchInto(1, pageSize, 'replace');
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` captures the whole query
  }, [key, pageSize]);

  // Refetch what's on screen after mutations elsewhere (create / edit / delete).
  const loadedCount = state.items.length;
  useEffect(
    () =>
      repo.subscribe(() => fetchInto(1, Math.max(pageSize, Math.ceil(loadedCount / pageSize) * pageSize), 'replace')),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-subscribe only when the source changes
    [repo, key, loadedCount],
  );

  const loading = state.key !== key;
  const hasMore = !loading && state.items.length < state.total;

  return {
    items: loading ? [] : state.items,
    total: state.total,
    loading,
    error: state.error,
    hasMore,
    loadingMore: state.loadingMore,
    refreshing: state.refreshing,
    /** next page; safe to call repeatedly (FlatList onEndReached) */
    loadMore: () => {
      if (!hasMore || state.loadingMore || state.error) return;
      setState((s) => ({ ...s, loadingMore: true }));
      fetchInto(Math.floor(state.items.length / pageSize) + 1, pageSize, 'append');
    },
    /** pull to refresh: reload the first page, keep items visible meanwhile */
    refresh: () => {
      setState((s) => ({ ...s, refreshing: true }));
      fetchInto(1, pageSize, 'replace');
    },
    /** after an error */
    reload: () => {
      setState((s) => ({ ...s, key: null, error: undefined }));
      fetchInto(1, pageSize, 'replace');
    },
  };
}
