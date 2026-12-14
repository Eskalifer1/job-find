import type { Vacancy, VacancyPage } from '@/api/vacancies/vacancySchema';

/** What the list region shows; one vocabulary for the hook and the components that render it. */
const VACANCY_LIST_STATUS = {
  LOADING: 'loading',
  ERROR: 'error',
  EMPTY: 'empty',
  READY: 'ready',
} as const;

/** The first load: no data and no failure yet. */
interface LoadingVacancyList {
  status: typeof VACANCY_LIST_STATUS.LOADING;
  items: null;
  total: null;
  isPlaceholderData: false;
}

/** The first load failed, and there is no earlier result to show instead. */
interface FailedVacancyList {
  status: typeof VACANCY_LIST_STATUS.ERROR;
  items: null;
  total: null;
  isPlaceholderData: false;
}

/** A result with no matches. */
interface EmptyVacancyList {
  status: typeof VACANCY_LIST_STATUS.EMPTY;
  /** Always empty; declared so every branch reads the same fields before narrowing. */
  items: [];
  total: 0;
  /** `true` while the previous result stays on screen and the new one is on its way. */
  isPlaceholderData: boolean;
}

/** A page of vacancies. */
interface ReadyVacancyList {
  status: typeof VACANCY_LIST_STATUS.READY;
  /** The page in the API's order; the client never re-sorts. */
  items: Vacancy[];
  /** The count of every match, not of this page. */
  total: number;
  /** `true` while the previous result stays on screen and the new one is on its way. */
  isPlaceholderData: boolean;
}

/** The list as the page reads it: one branch per thing the list region can show. */
type VacancyListState =
  | LoadingVacancyList
  | FailedVacancyList
  | EmptyVacancyList
  | ReadyVacancyList;

/** The part of a query result the list state is made from. */
interface VacancyListQuery {
  data: VacancyPage | undefined;
  isError: boolean;
  isPlaceholderData: boolean;
}

/**
 * Reads a query result as the one state the list region renders. Data wins over an error: a
 * failed background refetch keeps the list that is on screen.
 */
function toVacancyListState({
  data,
  isError,
  isPlaceholderData,
}: VacancyListQuery): VacancyListState {
  if (!data) {
    return {
      status: isError ? VACANCY_LIST_STATUS.ERROR : VACANCY_LIST_STATUS.LOADING,
      items: null,
      total: null,
      isPlaceholderData: false,
    };
  }
  if (data.total === 0) {
    return { status: VACANCY_LIST_STATUS.EMPTY, items: [], total: 0, isPlaceholderData };
  }

  return {
    status: VACANCY_LIST_STATUS.READY,
    items: data.items,
    total: data.total,
    isPlaceholderData,
  };
}

export type { VacancyListState };
export { toVacancyListState, VACANCY_LIST_STATUS };
