import { queryOptions } from '@tanstack/react-query';

import { apiFetch } from '@/api/client/apiFetch';
import { toSearchParams } from '@/api/client/toSearchParams';

import { type VacancyListInput, vacancyListParamsSchema } from '../listParams';
import { vacancyKeys } from '../vacancyKeys';
import { vacancyPageSchema, vacancySchema } from '../vacancySchema';

/**
 * Longer than the default, so Back finds the list cached and the scroll position can be restored.
 */
const LIST_GC_TIME_MS = 30 * 60 * 1000;

const vacancyQueries = {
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
  detail: (id: number) =>
    queryOptions({
      queryKey: vacancyKeys.detail(id),
      queryFn: ({ signal }) => apiFetch(`/vacancies/${id}`, { schema: vacancySchema, signal }),
    }),
};

export { vacancyQueries };
