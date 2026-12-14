import { describe, expect, it } from 'vitest';

import { formatLocationLine } from '.';

const KYIV = { id: 1, name: 'Київ' };

describe('formatLocationLine', () => {
  it.each([
    ['a city and remote', KYIV, true, 'Київ · Віддалено'],
    ['a city', KYIV, false, 'Київ'],
    ['remote only', null, true, 'Віддалено'],
    ['neither', null, false, null],
  ])('reads %s', (_name, city, remote, expected) => {
    expect(formatLocationLine(city, remote)).toBe(expected);
  });
});
