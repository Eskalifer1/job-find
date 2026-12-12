import { describe, expect, it } from 'vitest';

import { type SearchParamValue, toSearchParams } from '.';

describe('toSearchParams', () => {
  it.each<[string, Record<string, SearchParamValue>, string]>([
    ['an empty object', {}, ''],
    ['an undefined value, skipped', { q: undefined }, ''],
    ['a string', { q: 'react' }, 'q=react'],
    ['a string with a space, escaped', { q: 'react dev' }, 'q=react+dev'],
    ['a number', { page: 3 }, 'page=3'],
    ['zero, which is a value', { salaryFrom: 0 }, 'salaryFrom=0'],
    ['true, written as the flag 1', { remote: true }, 'remote=1'],
    [
      'several fields in key order, skipping the undefined one',
      { q: 'react', city: undefined, page: 2, remote: true },
      'q=react&page=2&remote=1',
    ],
  ])('writes %s', (_label, fields, expected) => {
    expect(toSearchParams(fields).toString()).toBe(expected);
  });
});
