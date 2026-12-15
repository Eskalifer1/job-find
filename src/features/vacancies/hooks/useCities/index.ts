import { useQuery } from '@tanstack/react-query';

import { cityQueries } from '@/api/cities/cityQueries';
import type { City } from '@/api/cities/citySchema';

const CITIES_STATUS = {
  LOADING: 'loading',
  ERROR: 'error',
  READY: 'ready',
} as const;

interface LoadingCities {
  status: typeof CITIES_STATUS.LOADING;
  cities: undefined;
  retry: () => void;
}

interface FailedCities {
  status: typeof CITIES_STATUS.ERROR;
  cities: undefined;
  retry: () => void;
}

/** A failed background refetch keeps the list, so data wins over an error. */
interface ReadyCities {
  status: typeof CITIES_STATUS.READY;
  cities: City[];
  retry: () => void;
}

type UseCitiesResult = LoadingCities | FailedCities | ReadyCities;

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
