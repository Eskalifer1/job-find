const ROUTES = {
  LIST: '/',
  VACANCIES: '/vacancies',
  VACANCY: '/vacancies/:id',
} as const;

function vacancyPath(id: number): string {
  return `${ROUTES.VACANCIES}/${id}`;
}

export { ROUTES, vacancyPath };
