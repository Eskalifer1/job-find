import { QueryClient } from '@tanstack/react-query';

import { API_ERROR, ApiError } from '@/api/client/ApiError';

const STALE_TIME_MS = 30_000;
const MAX_RETRIES = 2;

/**
 * Retry a failed query up to twice, on a network error or a 5xx. A 4xx will answer the same
 * again, and a body that failed its schema is a contract break, so neither is retried.
 * @param failureCount failures so far; `0` on the first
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

/** A `QueryClient` with the app's defaults; individual queries override them (cities never go stale). */
function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { staleTime: STALE_TIME_MS, retry: shouldRetryQuery },
    },
  });
}

/**
 * The app's one cache. The router's loader and the `QueryClientProvider` read the same instance,
 * so a request the loader starts is the one the page then joins.
 */
const queryClient = createQueryClient();

export { createQueryClient, queryClient, shouldRetryQuery };
