import type { QueryClient } from '@tanstack/react-query';

import { vacancyKeys } from '@/api/vacancies/vacancyKeys';
import { vacancyQueries } from '@/api/vacancies/vacancyQueries';
import type { VacancyPage } from '@/api/vacancies/vacancySchema';

import { findListedVacancy } from '../findListedVacancy';

/**
 * The query options for `GET /vacancies/:id` with the vacancy from the freshest cached list page
 * that holds it as `initialData`, dated at the epoch so it is always stale and always refetched:
 * a page opened from the list has no skeleton, and its answer replaces the copy. Every starter of
 * this query (the page, the hover prefetch, the route's loader) uses these options, because the
 * copy must be in the cache when the request starts: a favorite saved while it is in flight
 * cancels the request, and a cancel reverts to the state it started from.
 */
function vacancyDetailQuery(queryClient: QueryClient, id: number) {
  return {
    ...vacancyQueries.detail(id),
    initialData: (): ReturnType<typeof findListedVacancy> =>
      findListedVacancy(
        queryClient
          .getQueriesData<VacancyPage>({ queryKey: vacancyKeys.lists() })
          .map(([key, page]) => ({
            page,
            updatedAt: queryClient.getQueryState<VacancyPage>(key)?.dataUpdatedAt ?? 0,
          })),
        id,
      ),
    initialDataUpdatedAt: 0,
  };
}

export { vacancyDetailQuery };
