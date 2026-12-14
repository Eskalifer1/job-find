import { afterEach, describe, expect, it, vi } from 'vitest';

import { cityListSchema } from '@/api/cities/citySchema';
import { vacancySchema } from '@/api/vacancies/vacancySchema';

import { CITY_FIXTURES } from '../cities';
import { createVacancyFixtures } from '.';

const NOW = new Date('2026-06-15T10:00:00.000Z');
const MS_PER_DAY = 86_400_000;

describe('fixtures', () => {
  const vacancies = createVacancyFixtures(NOW);

  it('parse with the API schemas', () => {
    expect(cityListSchema.safeParse(CITY_FIXTURES).success).toBe(true);
    for (const vacancy of vacancies) {
      expect(vacancySchema.safeParse(vacancy).success, `vacancy ${vacancy.id}`).toBe(true);
    }
  });

  it('hold the ten cities and enough vacancies for four pages', () => {
    expect(CITY_FIXTURES).toHaveLength(10);
    expect(vacancies).toHaveLength(35);
    expect(new Set(vacancies.map((vacancy) => vacancy.id)).size).toBe(35);
  });

  it('only use cities from the list', () => {
    const cityIds = new Set(CITY_FIXTURES.map((city) => city.id));

    for (const vacancy of vacancies) {
      expect(vacancy.city === null || cityIds.has(vacancy.city.id)).toBe(true);
    }
  });

  it('cover the salary, logo and flag edge cases', () => {
    expect(vacancies.some((vacancy) => vacancy.salary === null)).toBe(true);
    expect(vacancies.some((vacancy) => vacancy.salary?.from && !vacancy.salary.to)).toBe(true);
    expect(vacancies.some((vacancy) => vacancy.salary?.to && !vacancy.salary.from)).toBe(true);
    expect(vacancies.some((vacancy) => vacancy.company.logo === null)).toBe(true);
    expect(vacancies.some((vacancy) => vacancy.isClosed)).toBe(true);
    expect(vacancies.some((vacancy) => vacancy.isHot)).toBe(true);
    expect(vacancies.some((vacancy) => vacancy.isFavorite)).toBe(true);
    expect(vacancies.some((vacancy) => vacancy.city === null && vacancy.remote)).toBe(true);
  });

  it('include a wide logo, a 100-character title and nine tags', () => {
    expect(
      vacancies.some((vacancy) =>
        decodeURIComponent(vacancy.company.logo ?? '').includes('width="200" height="80"'),
      ),
    ).toBe(true);
    expect(vacancies.some((vacancy) => vacancy.title.length === 100)).toBe(true);
    expect(vacancies.some((vacancy) => vacancy.tags.length === 9)).toBe(true);
  });

  it('only use inline data URLs for logos, never a host', () => {
    for (const vacancy of vacancies) {
      expect(vacancy.company.logo?.startsWith('data:image/svg+xml,') ?? true).toBe(true);
    }
  });

  it('include a multi-line description with an empty line', () => {
    expect(vacancies.some((vacancy) => vacancy.description.includes('\n\n'))).toBe(true);
  });

  it('give every company a name a search can match, in a title or a company', () => {
    expect(
      vacancies.filter((vacancy) => vacancy.company.name === 'Техносфера').length,
    ).toBeGreaterThan(1);
    expect(vacancies.some((vacancy) => /react/i.test(vacancy.title))).toBe(true);
  });

  it('spread publish dates from minutes ago to last year, relative to now', () => {
    const ages = vacancies.map((vacancy) => NOW.getTime() - Date.parse(vacancy.publishedAt));

    expect(Math.min(...ages)).toBeLessThan(60 * 60_000);
    expect(ages.some((age) => age > 2 * MS_PER_DAY && age < 7 * MS_PER_DAY)).toBe(true);
    expect(ages.some((age) => age > 8 * MS_PER_DAY)).toBe(true);
    expect(
      vacancies.some(
        (vacancy) => new Date(vacancy.publishedAt).getFullYear() === NOW.getFullYear() - 1,
      ),
    ).toBe(true);
  });

  it('moves every date with now', () => {
    const later = createVacancyFixtures(new Date(NOW.getTime() + MS_PER_DAY));

    expect(
      Date.parse(later[0]?.publishedAt ?? '') - Date.parse(vacancies[0]?.publishedAt ?? ''),
    ).toBe(MS_PER_DAY);
  });

  describe('yesterday', () => {
    afterEach(() => {
      vi.unstubAllEnvs();
    });

    // 22:30 UTC is 01:30 on June 16 in Kyiv, but still June 15 in Los Angeles and already June 16 in Auckland.
    it.each(['America/Los_Angeles', 'Pacific/Auckland', 'UTC'])(
      'is noon of the previous Kyiv day on a machine in %s',
      (zone) => {
        vi.stubEnv('TZ', zone);

        const published = createVacancyFixtures(new Date('2026-06-15T22:30:00.000Z')).map(
          (vacancy) => vacancy.publishedAt,
        );

        // Noon on June 15 in Kyiv (UTC+3 in summer).
        expect(published).toContain('2026-06-15T09:00:00.000Z');
      },
    );
  });
});
