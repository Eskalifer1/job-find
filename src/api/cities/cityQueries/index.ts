import { queryOptions } from '@tanstack/react-query';

import { apiFetch } from '@/api/client/apiFetch';

import { cityKeys } from '../cityKeys';
import { cityListSchema } from '../citySchema';

/** Query options for the city reference list. */
const cityQueries = {
  /** Reference data that does not change within a session, so it never goes stale. */
  all: () =>
    queryOptions({
      queryKey: cityKeys.all,
      queryFn: ({ signal }) => apiFetch('/cities', { schema: cityListSchema, signal }),
      staleTime: Infinity,
    }),
};

export { cityQueries };
