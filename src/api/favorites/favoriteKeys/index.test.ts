import { describe, expect, it } from 'vitest';

import { favoriteKeys } from '.';

describe('favoriteKeys', () => {
  it('nests the toggle key under all', () => {
    expect(favoriteKeys.toggle(7).slice(0, 1)).toEqual(favoriteKeys.all);
  });

  it('separates toggles by id, so 1 never matches 10', () => {
    expect(favoriteKeys.toggle(1)).not.toEqual(favoriteKeys.toggle(10));
    expect(favoriteKeys.toggle(1)).toEqual(favoriteKeys.toggle(1));
  });
});
