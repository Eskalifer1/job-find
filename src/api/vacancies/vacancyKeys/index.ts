import type { VacancyListParams } from '../listParams';

/** Query keys for vacancies: `all`, `lists()`, `list(params)`, `detail(id)`. */
const vacancyKeys = {
  all: ['vacancies'] as const,
  lists: () => [...vacancyKeys.all, 'list'] as const,
  /**
   * Takes params already parsed by `vacancyListParamsSchema`, so `{}` and `{ page: 1 }` have been
   * reduced to one object before they get here; the key does not parse again.
   */
  list: (params: VacancyListParams) => [...vacancyKeys.lists(), params] as const,
  detail: (id: number) => [...vacancyKeys.all, 'detail', id] as const,
};

export { vacancyKeys };
