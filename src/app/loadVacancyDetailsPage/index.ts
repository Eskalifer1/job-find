/**
 * Loads the details page's chunk. The route and the idle preload both call this one function, so
 * they name the same `import()` and hit the same chunk.
 */
function loadVacancyDetailsPage(): Promise<typeof import('@/pages/VacancyDetailsPage')> {
  return import('@/pages/VacancyDetailsPage');
}

export { loadVacancyDetailsPage };
