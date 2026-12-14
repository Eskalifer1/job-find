import { HttpResponse, http } from 'msw/http';

import { buildApiUrl } from '@/api/client/buildApiUrl';
import { HTTP_STATUS } from '@/api/client/httpStatus';
import { FLAG_TRUE } from '@/api/client/toSearchParams';
import { FIRST_PAGE } from '@/api/vacancies/listParams';
import type { Vacancy, VacancyPage } from '@/api/vacancies/vacancySchema';
import { createVacancyFixtures } from '@/mocks/fixtures/vacancies';
import { mockFavorites } from '@/mocks/mockFavorites';

import { readNonNegativeInt } from '../readNonNegativeInt';

const PAGE_SIZE = 10;

function currentVacancies(): Vacancy[] {
  return createVacancyFixtures(new Date()).map((vacancy) => ({
    ...vacancy,
    isFavorite: mockFavorites.has(vacancy.id),
  }));
}

function readPage(searchParams: URLSearchParams): number {
  const page = readNonNegativeInt(searchParams.get('page'));

  return page != null && page >= FIRST_PAGE ? page : FIRST_PAGE;
}

function topSalary(vacancy: Vacancy): number | null {
  return vacancy.salary?.to ?? vacancy.salary?.from ?? null;
}

function filterVacancies(vacancies: Vacancy[], searchParams: URLSearchParams): Vacancy[] {
  const query = searchParams.get('q')?.trim().toLowerCase();
  const city = searchParams.get('city');
  const salaryFrom = readNonNegativeInt(searchParams.get('salaryFrom'));
  const remoteOnly = searchParams.get('remote') === FLAG_TRUE;

  return vacancies.filter((vacancy) => {
    if (
      query &&
      !vacancy.title.toLowerCase().includes(query) &&
      !vacancy.company.name.toLowerCase().includes(query)
    ) {
      return false;
    }
    // An empty city is no filter; any other value that is not a listed city id matches nothing.
    if (city && vacancy.city?.id !== readNonNegativeInt(city)) {
      return false;
    }
    // An empty, negative or non-numeric salaryFrom is no filter.
    if (salaryFrom != null) {
      const top = topSalary(vacancy);

      if (top == null || top < salaryFrom) {
        return false;
      }
    }

    return !remoteOnly || vacancy.remote;
  });
}

function newestFirst(first: Vacancy, second: Vacancy): number {
  return Date.parse(second.publishedAt) - Date.parse(first.publishedAt) || second.id - first.id;
}

/** `GET /vacancies` and `GET /vacancies/:id`, answering as `docs/features/demo-mode.md` says. */
const vacancyHandlers = [
  http.get(buildApiUrl('/vacancies').href, ({ request }) => {
    const { searchParams } = new URL(request.url);
    const matches = filterVacancies(currentVacancies(), searchParams).sort(newestFirst);
    const page = readPage(searchParams);
    const body: VacancyPage = {
      items: matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
      total: matches.length,
      page,
      pages: Math.ceil(matches.length / PAGE_SIZE),
    };

    return HttpResponse.json(body);
  }),
  http.get(buildApiUrl('/vacancies/:id').href, ({ params }) => {
    const id = readNonNegativeInt(params['id']);
    const vacancy = currentVacancies().find((candidate) => candidate.id === id);

    return vacancy
      ? HttpResponse.json(vacancy)
      : new HttpResponse(null, { status: HTTP_STATUS.NOT_FOUND });
  }),
];

export { vacancyHandlers };
