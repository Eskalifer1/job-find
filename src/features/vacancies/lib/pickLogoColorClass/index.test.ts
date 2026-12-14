import { describe, expect, it } from 'vitest';

import { LOGO_COLOR_CLASSES, pickLogoColorClass } from '.';

describe('pickLogoColorClass', () => {
  it('gives the same company the same color every time', () => {
    expect(pickLogoColorClass('Техносфера')).toBe(pickLogoColorClass('Техносфера'));
  });

  it('can reach all six colors', () => {
    const names = Array.from({ length: 200 }, (_value, index) => `Компанія ${index}`);
    const reached = new Set(names.map(pickLogoColorClass));

    expect([...reached].sort()).toEqual([...LOGO_COLOR_CLASSES].sort());
    expect(reached.size).toBe(6);
  });
});
