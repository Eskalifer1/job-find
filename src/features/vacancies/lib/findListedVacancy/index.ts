import type { Vacancy, VacancyPage } from '@/api/vacancies/vacancySchema';

interface CachedListPage {
  page: VacancyPage | undefined;
  /** Milliseconds since the epoch. */
  updatedAt: number;
}

/**
 * The same vacancy in two pages of different age is the freshest copy's, so no stale flag flashes.
 */
function findListedVacancy(pages: readonly CachedListPage[], id: number): Vacancy | undefined {
  let freshest: { vacancy: Vacancy; updatedAt: number } | undefined;

  for (const { page, updatedAt } of pages) {
    const listed = page?.items.find((item) => item.id === id);

    if (listed && (!freshest || updatedAt > freshest.updatedAt)) {
      freshest = { vacancy: listed, updatedAt };
    }
  }

  return freshest?.vacancy;
}

export type { CachedListPage };
export { findListedVacancy };
