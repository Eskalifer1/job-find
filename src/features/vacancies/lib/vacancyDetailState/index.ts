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

/** No data and no failure yet. */
interface LoadingVacancyDetail {
  status: typeof VACANCY_DETAIL_STATUS.LOADING;
  vacancy: null;
  isListCopy: false;
}

/** The API says there is no such vacancy. */
interface MissingVacancyDetail {
  status: typeof VACANCY_DETAIL_STATUS.NOT_FOUND;
  vacancy: null;
  isListCopy: false;
}

/** The request failed any other way, and there is nothing earlier to show instead. */
interface FailedVacancyDetail {
  status: typeof VACANCY_DETAIL_STATUS.ERROR;
  vacancy: null;
  isListCopy: false;
}

/** A vacancy to show: the answer, a cached one, or the list's copy. */
interface ReadyVacancyDetail {
  status: typeof VACANCY_DETAIL_STATUS.READY;
  vacancy: Vacancy;
  /** `true` while the list's copy is shown and `GET /vacancies/:id` is still on its way. */
  isListCopy: boolean;
}

/** The details as the page reads it: one branch per thing the details region can show. */
type VacancyDetailState =
  | LoadingVacancyDetail
  | MissingVacancyDetail
  | FailedVacancyDetail
  | ReadyVacancyDetail;

/** The part of a query result the details state is made from. */
interface VacancyDetailQuery {
  /** The query's own status; `'success'` always comes with data. */
  status: QueryStatus;
  /** The answer, a cached one, or the list's copy. */
  data: Vacancy | undefined;
  error: Error | null;
  /** The data is still the list's copy and its request is on its way. */
  isListCopy: boolean;
}

/**
 * Reads a query result as the one state the details region renders. A 404 wins over data, so a
 * vacancy that is gone is never shown from a cached copy; any other failed refetch (status
 * `'error'` with data) keeps the vacancy on screen; without data the query's status decides.
 * @throws when a query reports `'success'` without data, which the library never does
 */
function toVacancyDetailState({
  status,
  data,
  error,
  isListCopy,
}: VacancyDetailQuery): VacancyDetailState {
  const isGone =
    status === 'error' && error instanceof ApiError && error.kind === API_ERROR.NOT_FOUND;

  if (isGone) {
    return { status: VACANCY_DETAIL_STATUS.NOT_FOUND, vacancy: null, isListCopy: false };
  }

  if (data) {
    return { status: VACANCY_DETAIL_STATUS.READY, vacancy: data, isListCopy };
  }

  switch (status) {
    case 'pending':
      return { status: VACANCY_DETAIL_STATUS.LOADING, vacancy: null, isListCopy: false };
    case 'error':
      return { status: VACANCY_DETAIL_STATUS.ERROR, vacancy: null, isListCopy: false };
    case 'success':
      throw new Error('A successful vacancy query has no data');
    default:
      return assertNever(status);
  }
}

export type { VacancyDetailState };
export { toVacancyDetailState, VACANCY_DETAIL_STATUS };
