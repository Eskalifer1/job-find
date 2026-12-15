import type { VacancyPage } from '@/api/vacancies/vacancySchema';

/** Returns `page` itself when nothing changes, so the cache keeps its reference. */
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
