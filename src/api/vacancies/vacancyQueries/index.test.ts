import { describe, expect, it } from 'vitest';

import { vacancyQueries } from '.';

describe('vacancyQueries.list', () => {
  it.each([
    ['no params and page 1', {}, { page: 1 }],
    ['a padded and a trimmed query', { q: ' react ' }, { q: 'react' }],
    ['no remote and remote false', {}, { remote: false }],
    ['typed values and the URL strings', { city: 3, remote: true }, { city: '3', remote: '1' }],
  ])('shares one query key for %s', (_label, first, second) => {
    expect(vacancyQueries.list(first).queryKey).toEqual(vacancyQueries.list(second).queryKey);
  });

  it('separates the key of lists that differ', () => {
    expect(vacancyQueries.list({ page: 2 }).queryKey).not.toEqual(vacancyQueries.list({}).queryKey);
  });
});

describe('vacancyQueries.list cache lifetime', () => {
  it('keeps a page for 30 minutes after its last reader goes, so Back finds it after a long stay', () => {
    expect(vacancyQueries.list({}).gcTime).toBe(30 * 60 * 1000);
  });
});
