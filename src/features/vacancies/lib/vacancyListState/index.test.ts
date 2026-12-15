import { describe, expect, it } from 'vitest';

import type { Vacancy, VacancyPage } from '@/api/vacancies/vacancySchema';

import { toVacancyListState, VACANCY_LIST_STATUS } from '.';

const VACANCY: Vacancy = {
  id: 1,
  title: 'QA-інженер',
  company: { name: 'Техносфера', logo: null },
  city: null,
  salary: null,
  remote: false,
  tags: [],
  description: 'Опис',
  publishedAt: '2026-12-12T11:55:00Z',
  isHot: false,
  isClosed: false,
  isFavorite: false,
};
const PAGE: VacancyPage = { items: [VACANCY], total: 41, page: 1, pages: 5 };
const EMPTY_PAGE: VacancyPage = { items: [], total: 0, page: 1, pages: 0 };

const LOADING_LIST = {
  status: VACANCY_LIST_STATUS.LOADING,
  items: null,
  total: null,
  page: null,
  pages: null,
};
const READY_LIST = {
  status: VACANCY_LIST_STATUS.READY,
  items: [VACANCY],
  total: 41,
  page: 1,
  pages: 5,
};
const EMPTY_LIST = {
  status: VACANCY_LIST_STATUS.EMPTY,
  items: [],
  total: 0,
  page: null,
  pages: 0,
};
const OUT_OF_RANGE_LIST = {
  status: VACANCY_LIST_STATUS.OUT_OF_RANGE,
  items: [],
  total: 41,
  page: null,
  pages: 5,
};
const SETTLED = { isError: false, requestedPage: 1 };

describe('toVacancyListState', () => {
  it.each([
    ['no data yet', { ...SETTLED, data: undefined }, LOADING_LIST],
    [
      'a failure with no data',
      { ...SETTLED, data: undefined, isError: true },
      { ...LOADING_LIST, status: VACANCY_LIST_STATUS.ERROR },
    ],
    ['a page of vacancies', { ...SETTLED, data: PAGE }, READY_LIST],
    ['a failed refetch that kept its data', { ...SETTLED, data: PAGE, isError: true }, READY_LIST],
    ['a result with no matches', { ...SETTLED, data: EMPTY_PAGE }, EMPTY_LIST],
    [
      'no matches on a page past the first as empty, not out of range',
      { ...SETTLED, data: EMPTY_PAGE, requestedPage: 99 },
      EMPTY_LIST,
    ],
    [
      'a page past the last as out of range',
      { ...SETTLED, data: { ...PAGE, items: [], page: 99 }, requestedPage: 99 },
      OUT_OF_RANGE_LIST,
    ],
    [
      'no items on a result with matches as out of range',
      { ...SETTLED, data: { ...PAGE, items: [] } },
      OUT_OF_RANGE_LIST,
    ],
    [
      'a requested page past the count as out of range, items or not',
      { ...SETTLED, data: { ...PAGE, page: 5 }, requestedPage: 6 },
      OUT_OF_RANGE_LIST,
    ],
  ])('reads %s', (_name, query, expected) => {
    expect(toVacancyListState(query)).toEqual(expected);
  });
});
