import { useEffect } from 'react';

import type { Repository } from '@/data/repository';
import { useAsync } from '@/hooks/use-async';

/** One row by id (details / edit screens). Refetches after mutations on the repository. */
export function useRepositoryItem<T extends { id: string }>(
  repo: Pick<Repository<T, never>, 'get' | 'subscribe'>,
  id: string | undefined,
) {
  const result = useAsync(() => (id ? repo.get(id) : Promise.resolve(undefined)), [repo, id]);
  const { refresh } = result;
  // eslint-disable-next-line react-hooks/exhaustive-deps -- refresh is recreated each render
  useEffect(() => repo.subscribe(() => refresh()), [repo]);
  return result;
}
