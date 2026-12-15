import { debounce, type Options, useQueryStates } from 'nuqs';

import type { City } from '@/api/cities/citySchema';

import { VACANCY_URL_PARSERS, type VacancyUrlValues, withKnownCity } from '../../lib/vacancyUrl';

const SEARCH_DEBOUNCE_MS = 300;

// `shallow: false` makes each write a router navigation too, so the request sees the URL only once
// the search's debounce has fired.
const URL_STATE_OPTIONS = { history: 'push', shallow: false } as const;

type VacancyUrlPatch = Partial<Omit<VacancyUrlValues, 'page'>>;

interface VacancyFilters {
  searchText: string;
  /** The city's id as text; `''` for all cities. */
  city: string;
  committedSalaryFrom: number | undefined;
  remote: boolean;
  hasFilters: boolean;
  changeSearch: (text: string) => void;
  changeCity: (city: string) => void;
  changeRemote: (remote: boolean) => void;
  /** `''` for no salary. */
  submit: (salaryDigits: string) => void;
}

function useVacancyFilters(cities?: City[]): VacancyFilters {
  const [urlState, setUrlState] = useQueryStates(VACANCY_URL_PARSERS, URL_STATE_OPTIONS);
  const { q: urlText, city, salaryFrom, remote } = withKnownCity(urlState, cities);
  const q = urlText.trim() === '' ? '' : urlText;

  // `q` goes with every write, so a search still waiting on its debounce lands in the same entry.
  const write = (patch: VacancyUrlPatch, options: Options = {}): void => {
    void setUrlState({ q, ...patch, page: null }, options);
  };

  return {
    searchText: q,
    city: city == null ? '' : String(city),
    committedSalaryFrom: salaryFrom ?? undefined,
    remote: remote ?? false,
    hasFilters: q !== '' || city != null || salaryFrom != null || remote != null,
    changeSearch: (typedText) => {
      const text = typedText.trim() === '' ? '' : typedText;

      write(
        { q: text },
        {
          history: 'replace',
          ...(text === '' ? {} : { limitUrlUpdates: debounce(SEARCH_DEBOUNCE_MS) }),
        },
      );
    },
    changeCity: (nextCity) => {
      write({ city: nextCity === '' ? null : Number(nextCity) });
    },
    changeRemote: (nextRemote) => {
      write({ remote: nextRemote ? true : null });
    },
    submit: (salaryDigits) => {
      const nextSalary = salaryDigits === '' ? null : Number(salaryDigits);

      // An unchanged salary replaces, so a repeated press adds no entry.
      write(
        { salaryFrom: nextSalary },
        { history: nextSalary === salaryFrom ? 'replace' : 'push' },
      );
    },
  };
}

export type { VacancyFilters };
export { useVacancyFilters };
