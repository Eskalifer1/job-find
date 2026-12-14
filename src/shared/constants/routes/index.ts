/** Every path the app links to, written once so the router and the links cannot disagree. */
const ROUTES = {
  LIST: '/',
  VACANCIES: '/vacancies',
  /** The details route's pattern; `vacancyPath` builds a concrete one. */
  VACANCY: '/vacancies/:id',
} as const;

/** The path of one vacancy's details page. */
function vacancyPath(id: number): string {
  return `${ROUTES.VACANCIES}/${id}`;
}

export { ROUTES, vacancyPath };
