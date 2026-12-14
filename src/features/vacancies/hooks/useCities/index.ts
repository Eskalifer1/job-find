import { useQuery } from '@tanstack/react-query';

import { cityQueries } from '@/api/cities/cityQueries';
import type { City } from '@/api/cities/citySchema';

/** What the cities request is doing; one vocabulary for the hook and the page that reads it. */
const CITIES_STATUS = {
  LOADING: 'loading',
  ERROR: 'error',
  READY: 'ready',
} as const;

/** The first attempt, retries included, has not answered. */
interface LoadingCities {
  status: typeof CITIES_STATUS.LOADING;
  cities: undefined;
  retry: () => void;
}

/** The request failed and there is no earlier list to show instead. */
interface FailedCities {
  status: typeof CITIES_STATUS.ERROR;
  cities: undefined;
  retry: () => void;
}

/** The list has loaded; a failed background refetch keeps it. */
interface ReadyCities {
  status: typeof CITIES_STATUS.READY;
  cities: City[];
  retry: () => void;
}

/** The city reference list as the page reads it; each branch declares every field. */
type UseCitiesResult = LoadingCities | FailedCities | ReadyCities;

/**
 * Reads `GET /cities`. `cities` is `undefined` until the request has loaded, and for good if it
 * fails; `retry` asks again, and shows `status: 'loading'` until the answer.
 */
function useCities(): UseCitiesResult {
  const query = useQuery(cityQueries.all());
  const retry = (): void => {
    void query.refetch();
  };

  if (query.data) {
    return { status: CITIES_STATUS.READY, cities: query.data, retry };
  }

  return {
    status: query.isError ? CITIES_STATUS.ERROR : CITIES_STATUS.LOADING,
    cities: undefined,
    retry,
  };
}

export type { UseCitiesResult };
export { CITIES_STATUS, useCities };
