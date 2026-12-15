import { useQuery, useQueryClient } from '@tanstack/react-query';

import { vacancyDetailQuery } from '../../lib/vacancyDetailQuery';
import { toVacancyDetailState, type VacancyDetailState } from '../../lib/vacancyDetailState';

interface UseVacancyDetailResult {
  state: VacancyDetailState;
  retry: () => void;
}

/**
 * The freshest cached list copy is the data until the request answers, so a list click shows no
 * skeleton; the request still always runs. A failure in the route's loader is not repeated.
 */
function useVacancyDetail(id: number): UseVacancyDetailResult {
  const queryClient = useQueryClient();
  const query = useQuery({ ...vacancyDetailQuery(queryClient, id), retryOnMount: false });

  return {
    state: toVacancyDetailState({
      status: query.status,
      data: query.data,
      error: query.error,
      isListCopy: query.isFetching && query.dataUpdatedAt === 0,
    }),
    retry: () => {
      void query.refetch();
    },
  };
}

export { useVacancyDetail };
