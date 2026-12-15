import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router';

import { cityQueries } from '@/api/cities/cityQueries';
import type { VacancyListParams } from '@/api/vacancies/listParams';

import { loadVacancyUrl, toVacancyListParams, withKnownCity } from '../../lib/vacancyUrl';

/** What the hook hands the page: the params to request and whether their city is still unchecked. */
interface UseVacancyListParamsResult {
  /** The URL's params, parsed; an invalid value is absent, and so is a city the loaded cities lack. */
  params: VacancyListParams;
  /**
   * `true` while the URL names a city and the cities have neither loaded nor failed once: the
   * city cannot be checked yet, so a failed list request may only mean the city is unknown (a
   * 422). The first failed attempt ends it for good, retries and a later retry by the User included.
   */
  isCityUnverified: boolean;
}

/**
 * The list's params as the URL holds them now, for the request: a write the User is still
 * typing (the search's debounce) is not in the URL yet, so it is not in these params either.
 * The URL is never rewritten.
 */
function useVacancyListParams(): UseVacancyListParamsResult {
  const [searchParams] = useSearchParams();
  const cities = useQuery(cityQueries.all());
  const asGiven = loadVacancyUrl(searchParams);

  return {
    params: toVacancyListParams(withKnownCity(asGiven, cities.data)),
    isCityUnverified:
      asGiven.city != null &&
      cities.isPending &&
      cities.failureCount === 0 &&
      // A retry of failed cities starts over as pending with no failures; the window stays closed.
      cities.errorUpdateCount === 0,
  };
}

export type { UseVacancyListParamsResult };
export { useVacancyListParams };
