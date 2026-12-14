import { describe, expect, it } from 'vitest';

import { cityQueries } from '.';

describe('cityQueries', () => {
  it('keeps the reference list in the cache for the whole session', () => {
    const options = cityQueries.all();

    expect(options.staleTime).toBe(Infinity);
    expect(options.gcTime).toBe(Infinity);
  });
});
