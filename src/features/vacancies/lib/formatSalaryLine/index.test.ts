import { describe, expect, it } from 'vitest';

import { formatSalaryLine } from '.';

describe('formatSalaryLine', () => {
  it.each([
    ['both bounds', { from: 25000, to: 35000 }, '25 000 – 35 000 грн'],
    ['a lower bound only', { from: 25000 }, 'від 25 000 грн'],
    ['an upper bound only', { to: 35000 }, 'до 35 000 грн'],
    ['no bounds', {}, null],
    ['no salary', null, null],
  ])('reads %s', (_name, salary, expected) => {
    expect(formatSalaryLine(salary)).toBe(expected);
  });
});
