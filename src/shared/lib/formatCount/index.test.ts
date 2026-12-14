import { describe, expect, it } from 'vitest';

import { formatCount } from '.';

const VACANCIES = { one: 'вакансію', few: 'вакансії', many: 'вакансій' };

describe('formatCount', () => {
  it.each([
    [0, '0 вакансій'],
    [1, '1 вакансію'],
    [3, '3 вакансії'],
    [11, '11 вакансій'],
    [21, '21 вакансію'],
    [112, '112 вакансій'],
  ])('writes %i with its noun form', (count, expected) => {
    expect(formatCount(count, VACANCIES)).toBe(expected);
  });
});
