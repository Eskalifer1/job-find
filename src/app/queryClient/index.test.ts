import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { API_ERROR, ApiError } from '@/api/client/ApiError';

import { createQueryClient, shouldRetryQuery } from '.';

describe('shouldRetryQuery', () => {
  it.each([
    ['a network error on the first failure', 0, new TypeError('Failed to fetch'), true],
    ['a network error on the second failure', 1, new TypeError('Failed to fetch'), true],
    ['a network error on the third failure', 2, new TypeError('Failed to fetch'), false],
    ['a 500 on the first failure', 0, new ApiError(500, API_ERROR.SERVER), true],
    ['a 503 on the second failure', 1, new ApiError(503, API_ERROR.SERVER), true],
    ['a 500 on the third failure', 2, new ApiError(500, API_ERROR.SERVER), false],
    ['a 404', 0, new ApiError(404, API_ERROR.NOT_FOUND), false],
    ['a 400', 0, new ApiError(400, API_ERROR.CLIENT), false],
    ['a schema mismatch', 0, new z.ZodError([]), false],
    ['a timeout', 0, new DOMException('The operation timed out.', 'TimeoutError'), false],
  ])('for %s answers %s', (_label, failureCount, error, expected) => {
    expect(shouldRetryQuery(failureCount, error)).toBe(expected);
  });
});

describe('createQueryClient', () => {
  it('keeps data fresh for 30 seconds and retries with the shared predicate', () => {
    const { queries } = createQueryClient().getDefaultOptions();

    expect(queries?.staleTime).toBe(30_000);
    expect(queries?.retry).toBe(shouldRetryQuery);
  });

  it('leaves refetch on window focus at its default', () => {
    expect(createQueryClient().getDefaultOptions().queries?.refetchOnWindowFocus).toBeUndefined();
  });
});
