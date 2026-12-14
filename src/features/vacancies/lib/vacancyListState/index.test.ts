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

describe('toVacancyListState', () => {
  it.each([
    [
      'no data yet',
      { data: undefined, isError: false, isPlaceholderData: false },
      {
        status: VACANCY_LIST_STATUS.LOADING,
        items: null,
        total: null,
        isPlaceholderData: false,
      },
    ],
    [
      'a failure with no data',
      { data: undefined, isError: true, isPlaceholderData: false },
      { status: VACANCY_LIST_STATUS.ERROR, items: null, total: null, isPlaceholderData: false },
    ],
    [
      'a page of vacancies',
      { data: PAGE, isError: false, isPlaceholderData: false },
      { status: VACANCY_LIST_STATUS.READY, items: [VACANCY], total: 41, isPlaceholderData: false },
    ],
    [
      'a failed refetch that kept its data',
      { data: PAGE, isError: true, isPlaceholderData: false },
      { status: VACANCY_LIST_STATUS.READY, items: [VACANCY], total: 41, isPlaceholderData: false },
    ],
    [
      'the previous page while the next loads',
      { data: PAGE, isError: false, isPlaceholderData: true },
      { status: VACANCY_LIST_STATUS.READY, items: [VACANCY], total: 41, isPlaceholderData: true },
    ],
    [
      'a result with no matches',
      { data: EMPTY_PAGE, isError: false, isPlaceholderData: false },
      { status: VACANCY_LIST_STATUS.EMPTY, items: [], total: 0, isPlaceholderData: false },
    ],
    [
      'no matches while the next result loads',
      { data: EMPTY_PAGE, isError: false, isPlaceholderData: true },
      { status: VACANCY_LIST_STATUS.EMPTY, items: [], total: 0, isPlaceholderData: true },
    ],
  ])('reads %s', (_name, query, expected) => {
    expect(toVacancyListState(query)).toEqual(expected);
  });
});
