import { useQuery, useQueryClient } from '@tanstack/react-query';

import { vacancyDetailQuery } from '../../lib/vacancyDetailQuery';
import { toVacancyDetailState, type VacancyDetailState } from '../../lib/vacancyDetailState';

/** What the details hook hands the page: the state to render and the retry for its error block. */
interface UseVacancyDetailResult {
  state: VacancyDetailState;
  /** Asks the API again; the error state's retry button calls it. */
  retry: () => void;
}

/**
 * Reads `GET /vacancies/:id`. Until it answers, the vacancy from the freshest cached list page
 * that holds it is its data (`vacancyDetailQuery`), so a page opened from the list has no
 * skeleton; the request still always runs and its answer replaces the copy. A failed request
 * other than a 404 leaves the copy on screen. A request that failed before the page mounted
 * (the route's loader) is not repeated on mount; the retry asks again.
 * @param id a valid vacancy id; the caller checks the route param before this runs
 */
function useVacancyDetail(id: number): UseVacancyDetailResult {
  const queryClient = useQueryClient();
  const query = useQuery({ ...vacancyDetailQuery(queryClient, id), retryOnMount: false });

  return {
    state: toVacancyDetailState({
      status: query.status,
      data: query.data,
      error: query.error,
      // The copy is dated at the epoch, so it is the data until the first answer.
      isListCopy: query.isFetching && query.dataUpdatedAt === 0,
    }),
    retry: () => {
      void query.refetch();
    },
  };
}

export { useVacancyDetail };
