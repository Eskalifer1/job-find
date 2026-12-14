import { useQuery, useQueryClient } from '@tanstack/react-query';

import { vacancyKeys } from '@/api/vacancies/vacancyKeys';
import { vacancyQueries } from '@/api/vacancies/vacancyQueries';
import type { VacancyPage } from '@/api/vacancies/vacancySchema';

import { findListedVacancy } from '../../lib/findListedVacancy';
import { toVacancyDetailState, type VacancyDetailState } from '../../lib/vacancyDetailState';

/** What the details hook hands the page: the state to render and the retry for its error block. */
interface UseVacancyDetailResult {
  state: VacancyDetailState;
  /** Asks the API again; the error state's retry button calls it. */
  retry: () => void;
}

/**
 * Reads `GET /vacancies/:id`. While it is pending, the vacancy from the freshest cached list page
 * that holds it stands in (`isPlaceholderData`), so a details page opened from the list has no
 * skeleton; the request still runs and its answer replaces the copy. The copy is not cached.
 * Once the request has failed the copy is gone for good: the error replaces it, and a retry
 * shows the skeleton, not the copy again.
 * @param id a valid vacancy id; the caller checks the route param before this runs
 */
function useVacancyDetail(id: number): UseVacancyDetailResult {
  const queryClient = useQueryClient();
  const query = useQuery({
    ...vacancyQueries.detail(id),
    placeholderData: () => {
      if (queryClient.getQueryState(vacancyKeys.detail(id))?.errorUpdateCount) {
        return undefined;
      }

      return findListedVacancy(
        queryClient
          .getQueriesData<VacancyPage>({ queryKey: vacancyKeys.lists() })
          .map(([key, page]) => ({
            page,
            updatedAt: queryClient.getQueryState<VacancyPage>(key)?.dataUpdatedAt ?? 0,
          })),
        id,
      );
    },
  });

  return {
    state: toVacancyDetailState({
      status: query.status,
      data: query.data,
      error: query.error,
      isPlaceholderData: query.isPlaceholderData,
    }),
    retry: () => {
      void query.refetch();
    },
  };
}

export { useVacancyDetail };
