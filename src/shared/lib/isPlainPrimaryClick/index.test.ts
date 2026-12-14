import { describe, expect, it } from 'vitest';

import { isPlainPrimaryClick } from '.';

const PLAIN = { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false };

describe('isPlainPrimaryClick', () => {
  it('is true for the primary button with no modifier, which is also a keyboard activation', () => {
    expect(isPlainPrimaryClick(PLAIN)).toBe(true);
  });

  it.each([
    ['the middle button', { button: 1 }],
    ['the secondary button', { button: 2 }],
    ['Ctrl', { ctrlKey: true }],
    ['Cmd', { metaKey: true }],
    ['Shift', { shiftKey: true }],
    ['Alt', { altKey: true }],
  ])('is false with %s', (_name, change) => {
    expect(isPlainPrimaryClick({ ...PLAIN, ...change })).toBe(false);
  });
});
