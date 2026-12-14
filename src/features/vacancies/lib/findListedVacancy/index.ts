import type { Vacancy, VacancyPage } from '@/api/vacancies/vacancySchema';

/** One cached list query, as far as the search needs it. */
interface CachedListPage {
  /** The page, or `undefined` while the query has no data yet. */
  page: VacancyPage | undefined;
  /** When the page was last written, in ms since the epoch (`dataUpdatedAt`). */
  updatedAt: number;
}

/**
 * The vacancy with `id` from the cached list page that holds it and was written last, whatever
 * its filters or page: the same vacancy in two pages of different age is the freshest copy's,
 * so a stale flag does not flash. The item is the list's copy, complete in this API.
 * @returns `undefined` when no cached page has it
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
