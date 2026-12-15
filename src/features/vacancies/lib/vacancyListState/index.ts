import type { Vacancy, VacancyPage } from '@/api/vacancies/vacancySchema';

const VACANCY_LIST_STATUS = {
  LOADING: 'loading',
  ERROR: 'error',
  EMPTY: 'empty',
  OUT_OF_RANGE: 'out-of-range',
  READY: 'ready',
} as const;

interface LoadingVacancyList {
  status: typeof VACANCY_LIST_STATUS.LOADING;
  items: null;
  total: null;
  page: null;
  pages: null;
}

interface FailedVacancyList {
  status: typeof VACANCY_LIST_STATUS.ERROR;
  items: null;
  total: null;
  page: null;
  pages: null;
}

interface EmptyVacancyList {
  status: typeof VACANCY_LIST_STATUS.EMPTY;
  items: [];
  total: 0;
  page: null;
  pages: number;
}

interface OutOfRangeVacancyList {
  status: typeof VACANCY_LIST_STATUS.OUT_OF_RANGE;
  items: [];
  total: number;
  page: null;
  pages: number;
}

interface ReadyVacancyList {
  status: typeof VACANCY_LIST_STATUS.READY;
  items: Vacancy[];
  total: number;
  page: number;
  pages: number;
}

type VacancyListState =
  | LoadingVacancyList
  | FailedVacancyList
  | EmptyVacancyList
  | OutOfRangeVacancyList
  | ReadyVacancyList;

interface VacancyListQuery {
  data: VacancyPage | undefined;
  isError: boolean;
  requestedPage: number;
}

/** Data wins over an error: a failed background refetch keeps the list that is on screen. */
function toVacancyListState({ data, isError, requestedPage }: VacancyListQuery): VacancyListState {
  if (!data) {
    return {
      status: isError ? VACANCY_LIST_STATUS.ERROR : VACANCY_LIST_STATUS.LOADING,
      items: null,
      total: null,
      page: null,
      pages: null,
    };
  }
  const { total, pages } = data;

  if (total === 0) {
    return {
      status: VACANCY_LIST_STATUS.EMPTY,
      items: [],
      total: 0,
      page: null,
      pages,
    };
  }

  if (data.items.length === 0 || requestedPage > pages) {
    return {
      status: VACANCY_LIST_STATUS.OUT_OF_RANGE,
      items: [],
      total,
      page: null,
      pages,
    };
  }

  return {
    status: VACANCY_LIST_STATUS.READY,
    items: data.items,
    total,
    page: requestedPage,
    pages,
  };
}

export type { VacancyListState };
export { toVacancyListState, VACANCY_LIST_STATUS };
