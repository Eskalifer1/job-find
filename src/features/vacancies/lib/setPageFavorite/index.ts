import type { VacancyPage } from '@/api/vacancies/vacancySchema';

/**
 * The page with vacancy `id` saved or removed. Returns `page` itself when it does not hold the
 * vacancy or already has the value, so the cache keeps its reference and nothing re-renders.
 */
function setPageFavorite(page: VacancyPage, id: number, isFavorite: boolean): VacancyPage {
  const isChanged = page.items.some((item) => item.id === id && item.isFavorite !== isFavorite);

  if (!isChanged) {
    return page;
  }

  return {
    ...page,
    items: page.items.map((item) => (item.id === id ? { ...item, isFavorite } : item)),
  };
}

export { setPageFavorite };
