/**
 * Provider-agnostic data access. Screens and hooks only know `Repository<T>`;
 * whether it talks to the mock store, a REST API or Supabase is decided by env.
 */
export type SortDir = 'asc' | 'desc';

/** A filter value: equality for scalars, "is one of" for arrays. */
export type FilterValue = string | number | boolean | (string | number)[];

export type ListQuery = {
  /** free text, matched against the resource's `searchFields` */
  search?: string;
  /** field → value; undefined values are ignored */
  filters?: Record<string, FilterValue | undefined>;
  sort?: { field: string; dir: SortDir };
  /** 1-based */
  page: number;
  pageSize: number;
};

export type Page<T> = { items: T[]; total: number; page: number; pageSize: number; hasMore: boolean };

export type Repository<T extends { id: string }, Input> = {
  list(query: ListQuery): Promise<Page<T>>;
  /** undefined when it doesn't exist */
  get(id: string): Promise<T | undefined>;
  create(input: Input): Promise<T>;
  update(id: string, input: Partial<Input>): Promise<T>;
  remove(id: string): Promise<void>;
  /** called after any create/update/remove: lists and details refetch. Returns unsubscribe. */
  subscribe(listener: () => void): () => void;
};

/** What each adapter implements (createRepository adds `subscribe`). */
export type Adapter<T extends { id: string }, Input> = Omit<Repository<T, Input>, 'subscribe'>;

export const toPage = <T>(items: T[], total: number, { page, pageSize }: ListQuery): Page<T> => ({
  items,
  total,
  page,
  pageSize,
  hasMore: page * pageSize < total,
});

/** Filters without undefined / empty-array values. */
export const activeFilters = (filters: ListQuery['filters'] = {}) =>
  Object.entries(filters).filter(
    (entry): entry is [string, FilterValue] => entry[1] !== undefined && !(Array.isArray(entry[1]) && !entry[1].length),
  );
