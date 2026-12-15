import type { Vacancy } from '@/api/vacancies/vacancySchema';
import { createVacancyFixtures } from '@/mocks/fixtures/vacancies';

const FIXTURE_NOW = new Date('2026-12-12T12:00:00Z');

/** Throws when no fixture has the id, so a test never reads `undefined`. */
function vacancyFixture(id: number, now: Date = FIXTURE_NOW): Vacancy {
  const vacancy = createVacancyFixtures(now).find((candidate) => candidate.id === id);

  if (!vacancy) {
    throw new Error(`No vacancy fixture with id ${id}`);
  }

  return vacancy;
}

export { FIXTURE_NOW, vacancyFixture };
