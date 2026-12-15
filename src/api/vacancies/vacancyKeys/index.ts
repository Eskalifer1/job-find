import type { VacancyListParams } from '../listParams';

const vacancyKeys = {
  all: ['vacancies'] as const,
  lists: () => [...vacancyKeys.all, 'list'] as const,
  /**
   * Takes params already parsed, so `{}` and `{ page: 1 }` are one key; it does not parse again.
   */
  list: (params: VacancyListParams) => [...vacancyKeys.lists(), params] as const,
  detail: (id: number) => [...vacancyKeys.all, 'detail', id] as const,
};

export { vacancyKeys };
