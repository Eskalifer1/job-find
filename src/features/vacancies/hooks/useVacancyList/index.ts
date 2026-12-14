import { keepPreviousData, useQuery } from '@tanstack/react-query';

import type { VacancyListInput } from '@/api/vacancies/listParams';
import { vacancyQueries } from '@/api/vacancies/vacancyQueries';

import { toVacancyListState, type VacancyListState } from '../../lib/vacancyListState';

/** What the list hook hands the page: the state to render and the retry for its error block. */
interface UseVacancyListResult {
  state: VacancyListState;
  /** Asks the API again; the error state's retry button calls it. */
  retry: () => void;
}

/** What the list hook may be told besides the params. */
interface UseVacancyListOptions {
  /** `false` holds the request, so the list stays in its first-load state; default `true`. */
  enabled?: boolean;
}

/**
 * Reads one page of `GET /vacancies` for `params`; with none, the unfiltered first page. The
 * previous result stays as placeholder data while new params load, so the list dims instead of
 * flashing a skeleton.
 */
function useVacancyList(
  params: VacancyListInput = {},
  { enabled = true }: UseVacancyListOptions = {},
): UseVacancyListResult {
  const query = useQuery({
    ...vacancyQueries.list(params),
    placeholderData: keepPreviousData,
    enabled,
  });

  return {
    state: toVacancyListState(query),
    retry: () => {
      void query.refetch();
    },
  };
}

export { useVacancyList };
