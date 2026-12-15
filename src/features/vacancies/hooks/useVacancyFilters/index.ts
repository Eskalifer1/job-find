import { debounce, type Options, useQueryStates } from 'nuqs';
import { useSearchParams } from 'react-router';

import type { City } from '@/api/cities/citySchema';
import { vacancyFieldSchemas } from '@/api/vacancies/listParams';

import {
  loadVacancyUrl,
  VACANCY_URL_PARSERS,
  type VacancyUrlValues,
  withKnownCity,
} from '../../lib/vacancyUrl';

const SEARCH_DEBOUNCE_MS = 300;

// `shallow: false` makes each write a router navigation too, so `useVacancyListParams` (and the
// request) only sees the URL once the search's debounce has fired.
const URL_STATE_OPTIONS = { history: 'push', shallow: false } as const;

/** The keys a write may change; `page` is not one, every list-changing write drops it. */
type VacancyUrlPatch = Partial<Omit<VacancyUrlValues, 'page'>>;

/** What the filter form shows and does; every write that changes the list drops the page. */
interface VacancyFilters {
  /** The search box's text as typed, a trailing space included; follows the URL on Back and Forward. */
  searchText: string;
  /** The selected city's id as text; `''` for all cities. */
  city: string;
  /** The URL's salary, `undefined` for none: the salary box re-seeds from it whenever it changes. */
  committedSalaryFrom: number | undefined;
  remote: boolean;
  /** Whether the URL holds a valid `q`, `city` (one the loaded cities list), `salaryFrom` or `remote`. */
  hasFilters: boolean;
  /** Shows the text at once and writes `q` 300 ms after the last call; an empty or all-space text writes at once, as none. */
  changeSearch: (text: string) => void;
  /** Writes the city at once; `''` for all cities. */
  changeCity: (city: string) => void;
  /** Writes the remote flag at once. */
  changeRemote: (remote: boolean) => void;
  /** Writes the salary and the search at once, flushing a pending `q`; `''` is no salary. */
  submit: (salaryDigits: string) => void;
}

/**
 * The filter form's URL state and its writes, through nuqs. A key is read as the URL spells it,
 * so the search shows every keystroke while the URL waits; an invalid value shows as empty and the
 * URL is left alone. A write that would mean the list the URL already holds adds no history entry.
 * @param cities the loaded cities; `undefined` before they load, when a URL's city is shown as is
 */
function useVacancyFilters(cities?: City[]): VacancyFilters {
  const [urlState, setUrlState] = useQueryStates(VACANCY_URL_PARSERS, URL_STATE_OPTIONS);
  const [searchParams] = useSearchParams();
  // An all-space `q` is no search: the field shows it empty, and the URL is left as it is.
  const shown = withKnownCity(urlState.q.trim() === '' ? { ...urlState, q: '' } : urlState, cities);
  const committed = withKnownCity(loadVacancyUrl(searchParams), cities);
  // A `q` write waiting on its debounce comes with its page drop; neither is in the URL yet.
  const isWritePending = urlState.q !== committed.q;

  const write = (patch: VacancyUrlPatch, options: Options = {}): void => {
    const next = { ...shown, ...patch };
    // Through the schema: text that differs only in an apostrophe's form or padding is one search.
    const isSameList =
      vacancyFieldSchemas.q.parse(next.q) === vacancyFieldSchemas.q.parse(committed.q) &&
      next.city === committed.city &&
      next.salaryFrom === committed.salaryFrom &&
      next.remote === committed.remote;

    if (isSameList) {
      const hasTextChanged = next.q !== shown.q;

      // Nothing to put back: the URL already means this list, and every key stays as it spells it.
      if (!hasTextChanged && !isWritePending) {
        return;
      }

      // Writing without a debounce drops the waiting write; the page it would drop is put back as
      // the URL spells it. As a replace, it adds no entry.
      void setUrlState(
        { q: next.q, ...(isWritePending ? { page: committed.page } : {}) },
        { history: 'replace' },
      );

      return;
    }

    // A search still waiting goes with this write, so the two land as one entry.
    void setUrlState({ ...(isWritePending ? { q: shown.q } : {}), ...patch, page: null }, options);
  };

  return {
    searchText: shown.q,
    city: shown.city == null ? '' : String(shown.city),
    committedSalaryFrom: shown.salaryFrom ?? undefined,
    remote: shown.remote ?? false,
    hasFilters:
      shown.q !== '' || shown.city != null || shown.salaryFrom != null || shown.remote != null,
    changeSearch: (typedText) => {
      // Spaces alone are no search: they never reach the URL, and the field drops them.
      const text = typedText.trim() === '' ? '' : typedText;

      write({ q: text }, text === '' ? {} : { limitUrlUpdates: debounce(SEARCH_DEBOUNCE_MS) });
    },
    changeCity: (city) => {
      write({ city: city === '' ? null : Number(city) });
    },
    changeRemote: (remote) => {
      write({ remote: remote ? true : null });
    },
    submit: (salaryDigits) => {
      write({ q: shown.q, salaryFrom: salaryDigits === '' ? null : Number(salaryDigits) });
    },
  };
}

export type { VacancyFilters };
export { useVacancyFilters };
