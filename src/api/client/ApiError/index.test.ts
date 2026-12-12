import { describe, expect, it } from 'vitest';

import { API_ERROR, ApiError } from '.';

describe('ApiError', () => {
  it.each([
    [404, API_ERROR.NOT_FOUND],
    [400, API_ERROR.CLIENT],
    [422, API_ERROR.CLIENT],
    [500, API_ERROR.SERVER],
    [503, API_ERROR.SERVER],
  ])('classifies status %i as %s', (status, kind) => {
    const error = ApiError.fromStatus(status);

    expect(error).toBeInstanceOf(Error);
    expect(error.status).toBe(status);
    expect(error.kind).toBe(kind);
  });
});
