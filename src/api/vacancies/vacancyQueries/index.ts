import { queryOptions } from '@tanstack/react-query';

import { apiFetch } from '@/api/client/apiFetch';
import { toSearchParams } from '@/api/client/toSearchParams';

import { type VacancyListInput, vacancyListParamsSchema } from '../listParams';
import { vacancyKeys } from '../vacancyKeys';
import { vacancyPageSchema, vacancySchema } from '../vacancySchema';

/**
 * How long a list page stays cached once nothing reads it. Longer than the default 5 minutes,
 * so Back from a details page the User stayed on finds the list rendered from the cache and
 * `ScrollRestoration` can land on the saved position instead of a skeleton.
 */
const LIST_GC_TIME_MS = 30 * 60 * 1000;

/** Query options for the vacancy list and a single vacancy. */
const vacancyQueries = {
  /** One page of `GET /vacancies`; `{}` and `{ page: 1 }` are the same cache entry. */
  list: (params: VacancyListInput) => {
    const parsed = vacancyListParamsSchema.parse(params);

    return queryOptions({
      queryKey: vacancyKeys.list(parsed),
      gcTime: LIST_GC_TIME_MS,
      queryFn: ({ signal }) =>
        apiFetch('/vacancies', {
          schema: vacancyPageSchema,
          searchParams: toSearchParams(parsed),
          signal,
        }),
    });
  },
  /** `GET /vacancies/:id`; an unknown id fails with an `ApiError` of kind `NOT_FOUND`. */
  detail: (id: number) =>
    queryOptions({
      queryKey: vacancyKeys.detail(id),
      queryFn: ({ signal }) => apiFetch(`/vacancies/${id}`, { schema: vacancySchema, signal }),
    }),
};

export { vacancyQueries };
