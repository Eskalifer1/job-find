import { describe, expect, it } from 'vitest';

import { CITY_FIXTURES } from '@/mocks/fixtures/cities';

import {
  loadVacancyUrl,
  toPageSearch,
  toVacancyListParams,
  VACANCY_URL_PARSERS,
  withKnownCity,
} from '.';

const NONE = { q: '', city: null, salaryFrom: null, remote: null, page: null };

describe('loadVacancyUrl', () => {
  it('reads every key as a typed value, and q as typed', () => {
    expect(loadVacancyUrl('?q=%20react%20&city=2&salaryFrom=25000&remote=1&page=0003')).toEqual({
      q: ' react ',
      city: 2,
      salaryFrom: 25000,
      remote: true,
      page: 3,
    });
  });

  it('reads an absent key as null, and q as the empty text', () => {
    expect(loadVacancyUrl('')).toEqual(NONE);
  });

  it('takes the first value of a key and ignores other keys', () => {
    expect(loadVacancyUrl(new URLSearchParams('city=2&city=3&utm=x'))).toEqual({
      ...NONE,
      city: 2,
    });
  });

  it.each([
    ['page', 'page=abc'],
    ['page', 'page=1'],
    ['page', 'page=-2'],
    ['city', 'city=abc'],
    ['city', 'city=0'],
    ['city', 'city=2abc'],
    ['salaryFrom', 'salaryFrom=-1'],
    ['salaryFrom', 'salaryFrom='],
    ['salaryFrom', 'salaryFrom=99999999'],
    ['remote', 'remote=maybe'],
    ['remote', 'remote=true'],
  ])('reads an invalid or default %s (%s) as null', (key, query) => {
    expect(loadVacancyUrl(query)[key as 'page' | 'city' | 'salaryFrom' | 'remote']).toBeNull();
  });

  it('reads page 0003 as the number 3', () => {
    expect(loadVacancyUrl('page=0003').page).toBe(3);
  });
});

describe('the parsers', () => {
  it('write a number as decimal text and the remote flag as 1', () => {
    expect(VACANCY_URL_PARSERS.salaryFrom.serialize(25000)).toBe('25000');
    expect(VACANCY_URL_PARSERS.page.serialize(3)).toBe('3');
    expect(VACANCY_URL_PARSERS.remote.serialize(true)).toBe('1');
  });
});

describe('withKnownCity', () => {
  const values = { ...NONE, city: 999, q: 'a' };

  it('keeps a city before the cities load', () => {
    expect(withKnownCity(values)).toEqual(values);
  });

  it('drops a city the loaded cities lack, and keeps one they hold', () => {
    expect(withKnownCity(values, CITY_FIXTURES)).toEqual({ ...values, city: null });
    expect(withKnownCity({ ...NONE, city: 1 }, CITY_FIXTURES)).toEqual({ ...NONE, city: 1 });
  });
});

describe('toVacancyListParams', () => {
  it('gives the request params: q trimmed, an absent value missing', () => {
    expect(
      toVacancyListParams({ q: ' react ', city: 2, salaryFrom: 0, remote: true, page: 3 }),
    ).toEqual({ q: 'react', city: 2, salaryFrom: 0, remote: true, page: 3 });
    expect(toVacancyListParams({ ...NONE, q: '   ' })).toEqual({});
    expect(toVacancyListParams({ ...NONE, page: 1 })).toEqual({});
  });
});

describe('toPageSearch', () => {
  it.each([
    ['', 3, '?page=3'],
    ['q=react&remote=1', 2, '?q=react&remote=1&page=2'],
    ['city=999&salaryFrom=-1&utm=a&page=abc', 4, '?city=999&salaryFrom=-1&utm=a&page=4'],
    ['q=react&page=3', 1, '?q=react'],
    ['page=3', 1, ''],
  ])('turns "%s" into page %i', (query, page, expected) => {
    expect(toPageSearch(new URLSearchParams(query), page)).toBe(expected);
  });
});
