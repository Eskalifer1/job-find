/** The route and the idle preload share this, so both hit the same chunk. */
function loadVacancyDetailsPage(): Promise<typeof import('@/pages/VacancyDetailsPage')> {
  return import('@/pages/VacancyDetailsPage');
}

export { loadVacancyDetailsPage };
