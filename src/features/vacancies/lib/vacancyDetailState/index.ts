import type { QueryStatus } from '@tanstack/react-query';

import { API_ERROR, ApiError } from '@/api/client/ApiError';
import type { Vacancy } from '@/api/vacancies/vacancySchema';
import { assertNever } from '@/shared/lib/assertNever';

const VACANCY_DETAIL_STATUS = {
  LOADING: 'loading',
  NOT_FOUND: 'not-found',
  ERROR: 'error',
  READY: 'ready',
} as const;

interface LoadingVacancyDetail {
  status: typeof VACANCY_DETAIL_STATUS.LOADING;
  vacancy: null;
  isListCopy: false;
}

interface MissingVacancyDetail {
  status: typeof VACANCY_DETAIL_STATUS.NOT_FOUND;
  vacancy: null;
  isListCopy: false;
}

interface FailedVacancyDetail {
  status: typeof VACANCY_DETAIL_STATUS.ERROR;
  vacancy: null;
  isListCopy: false;
}

interface ReadyVacancyDetail {
  status: typeof VACANCY_DETAIL_STATUS.READY;
  vacancy: Vacancy;
  isListCopy: boolean;
}

type VacancyDetailState =
  | LoadingVacancyDetail
  | MissingVacancyDetail
  | FailedVacancyDetail
  | ReadyVacancyDetail;

interface VacancyDetailQuery {
  status: QueryStatus;
  data: Vacancy | undefined;
  error: Error | null;
  isListCopy: boolean;
}

/**
 * A 404 wins over data, so a vacancy that is gone is never shown from a cached copy; any other
 * failed refetch keeps the vacancy on screen.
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
