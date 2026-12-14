import { describe, expect, it } from 'vitest';

import { parseVacancyId } from '.';

describe('parseVacancyId', () => {
  it.each([
    ['1', 1],
    ['42', 42],
    ['9007199254740991', 9007199254740991],
  ])('reads "%s" as the id %i', (raw, expected) => {
    expect(parseVacancyId(raw)).toBe(expected);
  });

  it.each([
    undefined,
    '',
    'abc',
    '0',
    '-1',
    '1.5',
    '1e3',
    '0x10',
    '01',
    ' 7',
    '7 ',
    '+7',
    '9007199254740993',
  ])('reads %j as no id', (raw) => {
    expect(parseVacancyId(raw)).toBeNull();
  });
});
