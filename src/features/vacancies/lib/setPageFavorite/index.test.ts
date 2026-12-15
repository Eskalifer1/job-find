import { describe, expect, it } from 'vitest';

import type { VacancyPage } from '@/api/vacancies/vacancySchema';
import { vacancyFixture } from '@/test/vacancyFixture';

import { setPageFavorite } from '.';

const SAVED = { ...vacancyFixture(1), isFavorite: true };
const NOT_SAVED = { ...vacancyFixture(2), isFavorite: false };
const PAGE: VacancyPage = { items: [SAVED, NOT_SAVED], total: 2, page: 1, pages: 1 };

describe('setPageFavorite', () => {
  it.each([
    ['saves a vacancy that was not saved', 2, true, [SAVED, { ...NOT_SAVED, isFavorite: true }]],
    ['removes a vacancy that was saved', 1, false, [{ ...SAVED, isFavorite: false }, NOT_SAVED]],
  ])('%s', (_label, id, isFavorite, items) => {
    expect(setPageFavorite(PAGE, id, isFavorite)).toEqual({ ...PAGE, items });
  });

  it.each([
    ['the vacancy already has the value', 1, true],
    ['the page does not hold the vacancy', 99, true],
  ])('returns the same page when %s', (_label, id, isFavorite) => {
    expect(setPageFavorite(PAGE, id, isFavorite)).toBe(PAGE);
  });

  it('keeps the items it did not change as the same objects', () => {
    const next = setPageFavorite(PAGE, 2, true);

    expect(next.items[0]).toBe(SAVED);
  });
});
