import { QueryClient } from '@tanstack/react-query';

import { API_ERROR, ApiError } from '@/api/client/ApiError';

const STALE_TIME_MS = 30_000;
const MAX_RETRIES = 2;

/**
 * Retries up to twice, on a network error or a 5xx only: a 4xx answers the same again,
 * and a body that failed its schema is a contract break.
 */
function shouldRetryQuery(failureCount: number, error: Error): boolean {
  if (failureCount >= MAX_RETRIES) {
    return false;
  }
  if (error instanceof ApiError) {
    return error.kind === API_ERROR.SERVER;
  }

  return error instanceof TypeError;
}

function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { staleTime: STALE_TIME_MS, retry: shouldRetryQuery },
    },
  });
}

/**
 * Shared by the router's loader and the `QueryClientProvider`, so a request the loader starts
 * is the one the page then joins.
 */
const queryClient = createQueryClient();

export { createQueryClient, queryClient, shouldRetryQuery };
