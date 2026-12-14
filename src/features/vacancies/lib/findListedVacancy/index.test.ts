import { describe, expect, it } from 'vitest';

import type { VacancyPage } from '@/api/vacancies/vacancySchema';
import { vacancyFixture } from '@/test/vacancyFixture';

import { findListedVacancy } from '.';

const first = vacancyFixture(1);
const second = vacancyFixture(2);
const third = vacancyFixture(3);

function pageOf(items: VacancyPage['items']): VacancyPage {
  return { items, total: items.length, page: 1, pages: 1 };
}

describe('findListedVacancy', () => {
  it('finds the vacancy in any cached page', () => {
    const pages = [
      { page: pageOf([first, second]), updatedAt: 1 },
      { page: pageOf([third]), updatedAt: 2 },
    ];

    expect(findListedVacancy(pages, third.id)).toBe(third);
    expect(findListedVacancy(pages, first.id)).toBe(first);
  });

  it('takes the copy written last when two pages hold the vacancy', () => {
    const stale = { ...first, isClosed: false };
    const fresh = { ...first, isClosed: true };

    expect(
      findListedVacancy(
        [
          { page: pageOf([stale]), updatedAt: 100 },
          { page: pageOf([fresh]), updatedAt: 200 },
        ],
        first.id,
      ),
    ).toBe(fresh);
    expect(
      findListedVacancy(
        [
          { page: pageOf([fresh]), updatedAt: 200 },
          { page: pageOf([stale]), updatedAt: 100 },
        ],
        first.id,
      ),
    ).toBe(fresh);
  });

  it('skips a list that has no data yet', () => {
    expect(findListedVacancy([{ page: undefined, updatedAt: 0 }], first.id)).toBeUndefined();
  });

  it('answers undefined when no cached page holds the id', () => {
    expect(findListedVacancy([{ page: pageOf([first]), updatedAt: 1 }], 9999)).toBeUndefined();
  });

  it('answers undefined for an empty cache', () => {
    expect(findListedVacancy([], 1)).toBeUndefined();
  });
});
