import { describe, expect, it } from 'vitest';

import { FROM_LIST_STATE, isFromListState } from '.';

describe('isFromListState', () => {
  it('recognizes the state the list links carry', () => {
    expect(isFromListState(FROM_LIST_STATE)).toBe(true);
  });

  it.each([
    null,
    undefined,
    'fromList',
    1,
    true,
    {},
    { fromList: false },
    { fromList: 'true' },
    [],
  ])('does not take %j for it', (state) => {
    expect(isFromListState(state)).toBe(false);
  });
});
