import { QueryClient } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { cityQueries } from '@/api/cities/cityQueries';
import { API_ERROR, ApiError } from '@/api/client/ApiError';
import { addFavorite } from '@/api/favorites/addFavorite';
import { removeFavorite } from '@/api/favorites/removeFavorite';
import type { VacancyListInput } from '@/api/vacancies/listParams';
import { vacancyQueries } from '@/api/vacancies/vacancyQueries';

const PAGE_SIZE = 10;

function fetchList(params: VacancyListInput) {
  return new QueryClient().fetchQuery(vacancyQueries.list(params));
}

function fetchDetail(id: number) {
  return new QueryClient().fetchQuery(vacancyQueries.detail(id));
}

describe('GET /vacancies', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('answers the first page, newest first, 10 per page', async () => {
    const page = await fetchList({});

    expect(page).toMatchObject({ total: 35, page: 1, pages: 4 });
    expect(page.items).toHaveLength(PAGE_SIZE);
    const times = page.items.map((vacancy) => Date.parse(vacancy.publishedAt));
    expect(times).toEqual([...times].sort((first, second) => second - first));
  });

  it('serves every item exactly once across the pages', async () => {
    const pages = await Promise.all([1, 2, 3, 4].map((page) => fetchList({ page })));
    const ids = pages.flatMap((page) => page.items.map((vacancy) => vacancy.id));

    expect(pages.map((page) => page.items.length)).toEqual([10, 10, 10, 5]);
    expect(new Set(ids).size).toBe(35);
  });

  it('keeps the requested page and returns no items past the last', async () => {
    expect(await fetchList({ page: 9 })).toMatchObject({ items: [], page: 9, total: 35, pages: 4 });
  });

  it('keeps the same order of vacancies whatever the time of day', async () => {
    async function idsAt(hour: number, minute: number): Promise<number[]> {
      vi.setSystemTime(new Date(2026, 5, 15, hour, minute));
      const pages = await Promise.all([1, 2, 3, 4].map((page) => fetchList({ page })));

      return pages.flatMap((page) => page.items.map((vacancy) => vacancy.id));
    }

    const earlyMorning = await idsAt(0, 30);

    expect(await idsAt(23, 30)).toEqual(earlyMorning);
    expect(await idsAt(7, 0)).toEqual(earlyMorning);
  });

  it.each(['abc', '0', '-2', '1.5', '1e1', '0x2', ' 2', '2.0', '1e21', '99999999999999999999'])(
    'treats page=%s as page 1',
    async (page) => {
      const url = new URL('/api/vacancies', window.location.origin);
      url.searchParams.set('page', page);
      const body = await (await fetch(url)).json();

      expect(body.page).toBe(1);
    },
  );

  it('matches q against the title and the company, ignoring case', async () => {
    const byTitle = await fetchList({ q: 'REACT' });
    const byCompany = await fetchList({ q: 'техносфера' });

    expect(byTitle.items.length).toBeGreaterThan(0);
    expect(byTitle.items.every((vacancy) => /react/i.test(vacancy.title))).toBe(true);
    expect(byCompany.items.length).toBeGreaterThan(1);
    expect(byCompany.items.every((vacancy) => vacancy.company.name === 'Техносфера')).toBe(true);
  });

  it('filters by city id and returns nothing for an unknown city', async () => {
    const lviv = await fetchList({ city: 2 });

    expect(lviv.items.length).toBeGreaterThan(0);
    expect(lviv.items.every((vacancy) => vacancy.city?.id === 2)).toBe(true);
    expect(await fetchList({ city: 999 })).toMatchObject({ items: [], total: 0 });
  });

  it('drops a vacancy without a salary when salaryFrom is set, even at 0', async () => {
    const all = await fetchList({});
    const paid = await fetchList({ salaryFrom: 0 });
    const wellPaid = await fetchList({ salaryFrom: 100000 });

    expect(all.items.some((vacancy) => vacancy.salary === null)).toBe(true);
    expect(paid.items.every((vacancy) => vacancy.salary !== null)).toBe(true);
    expect(paid.total).toBeLessThan(all.total);
    expect(wellPaid.total).toBeGreaterThan(0);
    expect(wellPaid.total).toBeLessThan(paid.total);
  });

  it.each(['salaryFrom=', 'salaryFrom=-5', 'salaryFrom=abc', 'city=', 'city=&salaryFrom='])(
    'ignores the empty or invalid filter in ?%s',
    async (query) => {
      const body = await (await fetch(`${window.location.origin}/api/vacancies?${query}`)).json();

      expect(body.total).toBe(35);
    },
  );

  it.each(['city=abc', 'city=1e0', 'city=-1'])('matches nothing for ?%s', async (query) => {
    const body = await (await fetch(`${window.location.origin}/api/vacancies?${query}`)).json();

    expect(body.total).toBe(0);
  });

  it('keeps only remote vacancies for remote=1', async () => {
    const remote = await fetchList({ remote: true });

    expect(remote.items.length).toBeGreaterThan(0);
    expect(remote.items.every((vacancy) => vacancy.remote)).toBe(true);
  });

  it('combines filters', async () => {
    const page = await fetchList({ q: 'developer', remote: true, salaryFrom: 70000 });

    expect(page.items.every((vacancy) => vacancy.remote && /developer/i.test(vacancy.title))).toBe(
      true,
    );
  });
});

describe('GET /vacancies/:id', () => {
  it('answers the vacancy', async () => {
    expect(await fetchDetail(3)).toMatchObject({ id: 3 });
  });

  it('answers 404 for an unknown id, as an ApiError of kind NOT_FOUND', async () => {
    const failure = await fetchDetail(9999).catch((error: unknown) => error);

    expect(failure).toBeInstanceOf(ApiError);
    expect(failure).toMatchObject({ status: 404, kind: API_ERROR.NOT_FOUND });
  });
});

describe('ids that are not plain digits', () => {
  it.each(['1e0', '1.0', '0x1', '-1'])('answers 404 for /vacancies/%s', async (id) => {
    const response = await fetch(`${window.location.origin}/api/vacancies/${id}`);

    expect(response.status).toBe(404);
  });

  it.each(['POST', 'DELETE'])(
    'answers 404 for %s /favorites/1e0 and changes nothing',
    async (method) => {
      const response = await fetch(`${window.location.origin}/api/favorites/1e0`, { method });

      expect(response.status).toBe(404);
      expect((await fetchDetail(1)).isFavorite).toBe(false);
    },
  );
});

describe('GET /cities', () => {
  it('answers the ten cities', async () => {
    const cities = await new QueryClient().fetchQuery(cityQueries.all());

    expect(cities).toHaveLength(10);
    expect(cities[0]).toEqual({ id: 1, name: 'Київ' });
  });
});

describe('favorites', () => {
  it('POST sets isFavorite and DELETE clears it, both idempotent', async () => {
    expect((await fetchDetail(3)).isFavorite).toBe(false);

    await addFavorite(3);
    await addFavorite(3);
    expect((await fetchDetail(3)).isFavorite).toBe(true);
    expect((await fetchList({})).items.find((vacancy) => vacancy.id === 3)?.isFavorite).toBe(true);

    await removeFavorite(3);
    await removeFavorite(3);
    expect((await fetchDetail(3)).isFavorite).toBe(false);

    await removeFavorite(2);
    expect((await fetchDetail(2)).isFavorite).toBe(false);
  });

  it('starts every test from the fixtures favorites', async () => {
    expect((await fetchDetail(3)).isFavorite).toBe(false);
    expect((await fetchDetail(2)).isFavorite).toBe(true);
  });
});
