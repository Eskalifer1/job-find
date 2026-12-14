/** Every path the app links to, written once so the router and the links cannot disagree. */
const ROUTES = {
  LIST: '/',
  VACANCIES: '/vacancies',
} as const;

/** The path of one vacancy's details page. */
function vacancyPath(id: number): string {
  return `${ROUTES.VACANCIES}/${id}`;
}

export { ROUTES, vacancyPath };
