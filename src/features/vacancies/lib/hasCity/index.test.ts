import { describe, expect, it } from 'vitest';

import { CITY_FIXTURES } from '@/mocks/fixtures/cities';

import { hasCity } from '.';

describe('hasCity', () => {
  it('finds a city by its id', () => {
    expect(hasCity(CITY_FIXTURES, 1)).toBe(true);
  });

  it.each([999, 0, Number.NaN])('does not find %s', (cityId) => {
    expect(hasCity(CITY_FIXTURES, cityId)).toBe(false);
  });

  it('finds nothing in an empty list', () => {
    expect(hasCity([], 1)).toBe(false);
  });
});
