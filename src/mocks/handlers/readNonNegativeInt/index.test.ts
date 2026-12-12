import { describe, expect, it } from 'vitest';

import { readNonNegativeInt } from '.';

describe('readNonNegativeInt', () => {
  it.each([
    ['7', 7],
    ['0', 0],
    ['0042', 42],
    ['1e0', null],
    ['1.0', null],
    ['0x1', null],
    ['99999999999999999999', null],
    ['9007199254740993', null],
    ['9007199254740991', 9007199254740991],
    ['-3', null],
    ['+3', null],
    [' 3', null],
    ['', null],
    ['abc', null],
    [undefined, null],
    [['1', '2'], null],
  ])('reads %j as %j', (raw, expected) => {
    expect(readNonNegativeInt(raw)).toBe(expected);
  });
});
