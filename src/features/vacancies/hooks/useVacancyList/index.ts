import { useEffect } from 'react';

import { keepPreviousData, noop, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  FIRST_PAGE,
  type VacancyListInput,
  vacancyListParamsSchema,
} from '@/api/vacancies/listParams';
import { vacancyQueries } from '@/api/vacancies/vacancyQueries';

import {
  toVacancyListState,
  VACANCY_LIST_STATUS,
  type VacancyListState,
} from '../../lib/vacancyListState';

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
 * flashing a skeleton. Once the page itself is in and another follows it, the next one is
 * prefetched with the same filters, once per page. It retries as any read does: a click on the
 * next page while it is in flight joins its request, which must not fail on the first error.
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

  // Taken apart so the prefetch depends on values: `params` is a new object on every render.
  const {
    page: requestedPage = FIRST_PAGE,
    q,
    city,
    salaryFrom,
    remote,
  } = vacancyListParamsSchema.parse(params);
  const state = toVacancyListState({
    data: query.data,
    isError: query.isError,
    isPlaceholderData: query.isPlaceholderData,
    requestedPage,
  });
  const nextPage =
    enabled &&
    state.status === VACANCY_LIST_STATUS.READY &&
    !state.isPlaceholderData &&
    state.page < state.pages
      ? state.page + 1
      : null;
  const queryClient = useQueryClient();

  useEffect(() => {
    if (nextPage === null) {
      return;
    }

    const nextParams = { q, city, salaryFrom, remote, page: nextPage };

    void queryClient.query({ ...vacancyQueries.list(nextParams) }).catch(noop);
  }, [queryClient, nextPage, q, city, salaryFrom, remote]);

  return {
    state,
    retry: () => {
      void query.refetch();
    },
  };
}

export { useVacancyList };
