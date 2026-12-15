import { useEffect } from 'react';

import { noop, useQuery, useQueryClient } from '@tanstack/react-query';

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

interface UseVacancyListResult {
  state: VacancyListState;
  retry: () => void;
}

interface UseVacancyListOptions {
  /**
   * `true` presents a failure as loading: a URL value still being checked (a city, until the cities
   * load) may be what made the request fail.
   */
  isFailureProvisional?: boolean;
}

/**
 * Params whose result is not cached read as loading, so an old result never stays under new ones.
 * Retries like any read: a click on the next page joins the prefetch, which must not fail at once.
 */
function useVacancyList(
  params: VacancyListInput = {},
  { isFailureProvisional = false }: UseVacancyListOptions = {},
): UseVacancyListResult {
  const query = useQuery(vacancyQueries.list(params));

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
    isError: query.isError && !isFailureProvisional,
    requestedPage,
  });
  const nextPage =
    state.status === VACANCY_LIST_STATUS.READY && state.page < state.pages ? state.page + 1 : null;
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
