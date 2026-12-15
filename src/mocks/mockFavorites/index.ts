import { createVacancyFixtures } from '@/mocks/fixtures/vacancies';

function seedFavoriteIds(): Set<number> {
  return new Set(
    createVacancyFixtures(new Date())
      .filter((vacancy) => vacancy.isFavorite)
      .map((vacancy) => vacancy.id),
  );
}

let favoriteIds = seedFavoriteIds();

/** In memory: they reset on a page reload, and tests call `reset()`. */
const mockFavorites = {
  has: (id: number): boolean => favoriteIds.has(id),
  add: (id: number): void => {
    favoriteIds.add(id);
  },
  remove: (id: number): void => {
    favoriteIds.delete(id);
  },
  reset: (): void => {
    favoriteIds = seedFavoriteIds();
  },
};

export { mockFavorites };
