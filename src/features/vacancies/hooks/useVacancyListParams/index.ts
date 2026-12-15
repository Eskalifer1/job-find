import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router';

import { cityQueries } from '@/api/cities/cityQueries';
import type { VacancyListParams } from '@/api/vacancies/listParams';

import { loadVacancyUrl, toVacancyListParams, withKnownCity } from '../../lib/vacancyUrl';

interface UseVacancyListParamsResult {
  params: VacancyListParams;
  /**
   * `true` while the URL names a city that cannot be checked yet, so a failed list request may only
   * mean an unknown city (a 422). The first failed attempt ends it for good, retries included.
   */
  isCityUnverified: boolean;
}

/**
 * A write still debouncing is not in the URL yet, so it is not in these params; the URL is never
 * rewritten.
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
