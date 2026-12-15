import { describe, expect, it } from 'vitest';

import { vacancyListParamsSchema } from '../listParams';
import { vacancyKeys } from '.';

function listKey(input: Record<string, unknown>) {
  return vacancyKeys.list(vacancyListParamsSchema.parse(input));
}

describe('vacancyKeys', () => {
  it('nests every key under all', () => {
    expect(vacancyKeys.lists()).toEqual([...vacancyKeys.all, 'list']);
    expect(listKey({ q: 'a' }).slice(0, 2)).toEqual(vacancyKeys.lists());
    expect(vacancyKeys.detail(7).slice(0, 1)).toEqual(vacancyKeys.all);
  });

  it.each([
    ['no params and page 1', {}, { page: 1 }],
    ['no query and an empty query', {}, { q: '' }],
    ['a padded and a trimmed query', { q: ' react ' }, { q: 'react' }],
    ['no query and a blank query', {}, { q: '  ' }],
    ['no remote and remote false', {}, { remote: false }],
    ['page 1 typed and as the URL writes it', { page: 1 }, { page: '1' }],
    [
      'typed values and the URL strings',
      { city: 3, remote: true, page: 2 },
      { city: '3', remote: '1', page: '2' },
    ],
    ['no remote and remote 0 from the URL', {}, { remote: '0' }],
    ['an invalid page and no page', { page: 'abc' }, {}],
    ['a straight and a typographic apostrophe', { q: "кур'єр" }, { q: 'кур’єр' }],
  ])('shares one list key for %s', (_label, first, second) => {
    expect(listKey(first)).toEqual(listKey(second));
  });

  it('separates lists that differ', () => {
    expect(listKey({ page: 2 })).not.toEqual(listKey({}));
  });

  it('holds the parsed params in the key, with no absent field present', () => {
    expect(listKey({ q: ' react ', page: 1, remote: false })).toStrictEqual([
      ...vacancyKeys.lists(),
      { q: 'react' },
    ]);
  });

  it('separates details by id', () => {
    expect(vacancyKeys.detail(1)).not.toEqual(vacancyKeys.detail(2));
  });
});
