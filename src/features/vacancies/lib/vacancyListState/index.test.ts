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
  isPlaceholderData: false,
};
const READY_LIST = {
  status: VACANCY_LIST_STATUS.READY,
  items: [VACANCY],
  total: 41,
  page: 1,
  pages: 5,
  isPlaceholderData: false,
};
const EMPTY_LIST = {
  status: VACANCY_LIST_STATUS.EMPTY,
  items: [],
  total: 0,
  page: null,
  pages: 0,
  isPlaceholderData: false,
};
const OUT_OF_RANGE_LIST = {
  status: VACANCY_LIST_STATUS.OUT_OF_RANGE,
  items: [],
  total: 41,
  page: null,
  pages: 5,
  isPlaceholderData: false,
};
const SETTLED = { isError: false, isPlaceholderData: false, requestedPage: 1 };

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
    [
      'the previous page while the next loads, under its own page number',
      { ...SETTLED, data: { ...PAGE, page: 4 }, isPlaceholderData: true, requestedPage: 99 },
      { ...READY_LIST, page: 4, isPlaceholderData: true },
    ],
    [
      'a previous result shorter than the requested page, still loading',
      { ...SETTLED, data: PAGE, isPlaceholderData: true, requestedPage: 9 },
      { ...READY_LIST, page: 1, isPlaceholderData: true },
    ],
    ['a result with no matches', { ...SETTLED, data: EMPTY_PAGE }, EMPTY_LIST],
    [
      'no matches on a page past the first as empty, not out of range',
      { ...SETTLED, data: EMPTY_PAGE, requestedPage: 99 },
      EMPTY_LIST,
    ],
    [
      'no matches while the next result loads',
      { ...SETTLED, data: EMPTY_PAGE, isPlaceholderData: true },
      { ...EMPTY_LIST, isPlaceholderData: true },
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
    [
      'an out of range result while the next one loads',
      { ...SETTLED, data: { ...PAGE, items: [], page: 99 }, isPlaceholderData: true },
      { ...OUT_OF_RANGE_LIST, isPlaceholderData: true },
    ],
  ])('reads %s', (_name, query, expected) => {
    expect(toVacancyListState(query)).toEqual(expected);
  });
});
