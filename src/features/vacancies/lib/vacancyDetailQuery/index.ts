import type { QueryClient } from '@tanstack/react-query';

import { vacancyKeys } from '@/api/vacancies/vacancyKeys';
import { vacancyQueries } from '@/api/vacancies/vacancyQueries';
import type { VacancyPage } from '@/api/vacancies/vacancySchema';

import { findListedVacancy } from '../findListedVacancy';

/**
 * The list's copy is `initialData` dated at the epoch, so it is stale and always refetched.
 * Every starter must use these options: a cancel reverts the query to its start state.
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
