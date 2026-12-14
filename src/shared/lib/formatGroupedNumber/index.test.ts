import { describe, expect, it } from 'vitest';

import { formatGroupedNumber } from '.';

describe('formatGroupedNumber', () => {
  it.each([
    [0, '0'],
    [999, '999'],
    [1000, '1 000'],
    [25000, '25 000'],
    [150000, '150 000'],
    [1234567, '1 234 567'],
  ])('writes %i as "%s"', (value, expected) => {
    expect(formatGroupedNumber(value)).toBe(expected);
  });
});
