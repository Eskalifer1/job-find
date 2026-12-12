import { createVacancyFixtures } from '@/mocks/fixtures/vacancies';

function seedFavoriteIds(): Set<number> {
  return new Set(
    createVacancyFixtures(new Date())
      .filter((vacancy) => vacancy.isFavorite)
      .map((vacancy) => vacancy.id),
  );
}

let favoriteIds = seedFavoriteIds();

/** The mock API's favorites, in memory: they reset on a page reload, and tests call `reset()`. */
const mockFavorites = {
  has: (id: number): boolean => favoriteIds.has(id),
  add: (id: number): void => {
    favoriteIds.add(id);
  },
  remove: (id: number): void => {
    favoriteIds.delete(id);
  },
  /** Back to the favorites the fixtures start with. */
  reset: (): void => {
    favoriteIds = seedFavoriteIds();
  },
};

export { mockFavorites };
