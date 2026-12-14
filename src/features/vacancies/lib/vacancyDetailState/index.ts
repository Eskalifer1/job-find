import type { QueryStatus } from '@tanstack/react-query';

import { API_ERROR, ApiError } from '@/api/client/ApiError';
import type { Vacancy } from '@/api/vacancies/vacancySchema';
import { assertNever } from '@/shared/lib/assertNever';

/** What the details region shows; one vocabulary for the hook and the components that render it. */
const VACANCY_DETAIL_STATUS = {
  LOADING: 'loading',
  NOT_FOUND: 'not-found',
  ERROR: 'error',
  READY: 'ready',
} as const;

/** No data, no placeholder and no failure yet. */
interface LoadingVacancyDetail {
  status: typeof VACANCY_DETAIL_STATUS.LOADING;
  vacancy: null;
  isPlaceholderData: false;
}

/** The API says there is no such vacancy. */
interface MissingVacancyDetail {
  status: typeof VACANCY_DETAIL_STATUS.NOT_FOUND;
  vacancy: null;
  isPlaceholderData: false;
}

/** The request failed any other way, and there is nothing earlier to show instead. */
interface FailedVacancyDetail {
  status: typeof VACANCY_DETAIL_STATUS.ERROR;
  vacancy: null;
  isPlaceholderData: false;
}

/** A vacancy to show: the answer, a cached one, or the list's copy while the answer is on its way. */
interface ReadyVacancyDetail {
  status: typeof VACANCY_DETAIL_STATUS.READY;
  vacancy: Vacancy;
  /** `true` while the list's copy is shown and `GET /vacancies/:id` has not answered. */
  isPlaceholderData: boolean;
}

/** The details as the page reads it: one branch per thing the details region can show. */
type VacancyDetailState =
  | LoadingVacancyDetail
  | MissingVacancyDetail
  | FailedVacancyDetail
  | ReadyVacancyDetail;

/** Every state that draws the details region itself; not found is a page of its own. */
type ShownVacancyDetailState = Exclude<VacancyDetailState, MissingVacancyDetail>;

/** The part of a query result the details state is made from. */
interface VacancyDetailQuery {
  /** The query's own status; `'success'` always comes with data. */
  status: QueryStatus;
  /** The answer, the cached one, or the list's copy while the answer is on its way. */
  data: Vacancy | undefined;
  error: Error | null;
  isPlaceholderData: boolean;
}

/**
 * Reads a query result as the one state the details region renders. Data wins over everything
 * else, so a failed background refetch (status `'error'` with data) keeps the vacancy on screen;
 * without data the query's status decides, each one named.
 * @throws when a query reports `'success'` without data, which the library never does
 */
function toVacancyDetailState({
  status,
  data,
  error,
  isPlaceholderData,
}: VacancyDetailQuery): VacancyDetailState {
  if (data) {
    return { status: VACANCY_DETAIL_STATUS.READY, vacancy: data, isPlaceholderData };
  }

  switch (status) {
    case 'pending':
      return { status: VACANCY_DETAIL_STATUS.LOADING, vacancy: null, isPlaceholderData: false };
    case 'error':
      return {
        status:
          error instanceof ApiError && error.kind === API_ERROR.NOT_FOUND
            ? VACANCY_DETAIL_STATUS.NOT_FOUND
            : VACANCY_DETAIL_STATUS.ERROR,
        vacancy: null,
        isPlaceholderData: false,
      };
    case 'success':
      throw new Error('A successful vacancy query has no data');
    default:
      return assertNever(status);
  }
}

export type { ShownVacancyDetailState, VacancyDetailState };
export { toVacancyDetailState, VACANCY_DETAIL_STATUS };
