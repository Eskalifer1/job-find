import { describe, expect, it } from 'vitest';

import { keyByOccurrence } from '.';

describe('keyByOccurrence', () => {
  it('numbers each occurrence, so a repeated text keeps a unique key', () => {
    expect(keyByOccurrence(['React', 'Redux', 'React'])).toEqual([
      { key: 'React#0', text: 'React' },
      { key: 'Redux#0', text: 'Redux' },
      { key: 'React#1', text: 'React' },
    ]);
  });

  it('answers an empty list for no texts', () => {
    expect(keyByOccurrence([])).toEqual([]);
  });
});
