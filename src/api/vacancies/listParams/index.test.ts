import { describe, expect, it } from 'vitest';

import { vacancyListParamsSchema } from '.';

describe('vacancyListParamsSchema', () => {
  it.each([
    ['nothing', {}, {}],
    ['unknown keys, stripped', { sort: 'new', q: 'react', extra: 1 }, { q: 'react' }],

    ['a query', { q: 'react' }, { q: 'react' }],
    ['a padded query, trimmed', { q: ' react ' }, { q: 'react' }],
    ['an empty query', { q: '' }, {}],
    ['a blank query', { q: '   ' }, {}],
    ['a query that is not text', { q: 5 }, {}],
    ['an apostrophe already in the API’s form', { q: 'кур’єр' }, { q: 'кур’єр' }],
    ['a straight apostrophe', { q: "кур'єр" }, { q: 'кур’єр' }],
    ['a modifier letter apostrophe', { q: 'курʼєр' }, { q: 'кур’єр' }],
    ['a backtick', { q: 'кур`єр' }, { q: 'кур’єр' }],
    ['an acute accent', { q: 'кур´єр' }, { q: 'кур’єр' }],
    ['a left single quotation mark', { q: 'кур‘єр' }, { q: 'кур’єр' }],
    ['every apostrophe in a query', { q: "здоров'я і кур`єр" }, { q: 'здоров’я і кур’єр' }],
    ['a query that is only an apostrophe', { q: "'" }, { q: '’' }],

    ['a typed city', { city: 3 }, { city: 3 }],
    ['a city from the URL', { city: '3' }, { city: 3 }],
    ['city 0', { city: 0 }, {}],
    ['city "0"', { city: '0' }, {}],
    ['a negative city', { city: -1 }, {}],
    ['an empty city', { city: '' }, {}],
    ['a fractional city', { city: '1.5' }, {}],
    ['a city that is not a number', { city: 'abc' }, {}],

    ['a typed zero salary floor, which is a real filter', { salaryFrom: 0 }, { salaryFrom: 0 }],
    ['a zero salary floor from the URL', { salaryFrom: '0' }, { salaryFrom: 0 }],
    ['a typed salary floor', { salaryFrom: 25000 }, { salaryFrom: 25000 }],
    ['a salary floor from the URL', { salaryFrom: '25000' }, { salaryFrom: 25000 }],
    ['the largest salary floor, 7 digits', { salaryFrom: 9999999 }, { salaryFrom: 9999999 }],
    ['the largest salary floor from the URL', { salaryFrom: '9999999' }, { salaryFrom: 9999999 }],
    ['a salary floor of 8 digits', { salaryFrom: 10000000 }, {}],
    ['a salary floor of 8 digits from the URL', { salaryFrom: '12345678' }, {}],
    ['a negative salary floor', { salaryFrom: -1 }, {}],
    ['a negative salary floor from the URL', { salaryFrom: '-1' }, {}],
    ['an empty salary floor', { salaryFrom: '' }, {}],
    ['a salary floor in exponent form', { salaryFrom: '1e1' }, {}],
    ['a salary floor in hex form', { salaryFrom: '0x2' }, {}],
    ['a salary floor with a space', { salaryFrom: ' 2' }, {}],
    ['a salary floor with a decimal tail', { salaryFrom: '2.0' }, {}],

    ['remote true', { remote: true }, { remote: true }],
    ['remote 1 from the URL', { remote: '1' }, { remote: true }],
    ['remote false', { remote: false }, {}],
    ['remote 0 from the URL', { remote: '0' }, {}],
    ['remote "true", which is not the API flag', { remote: 'true' }, {}],
    ['remote maybe', { remote: 'maybe' }, {}],
    ['an empty remote', { remote: '' }, {}],

    ['a typed page past 1', { page: 2 }, { page: 2 }],
    ['a page past 1 from the URL', { page: '2' }, { page: 2 }],
    ['page 1', { page: 1 }, {}],
    ['page 1 from the URL', { page: '1' }, {}],
    ['page 0', { page: 0 }, {}],
    ['a negative page', { page: -2 }, {}],
    ['a fractional page', { page: 2.5 }, {}],
    ['a fractional page from the URL', { page: '2.5' }, {}],
    ['an unsafe page', { page: 1e21 }, {}],
    ['an unsafe page from the URL', { page: '99999999999999999999' }, {}],
    ['NaN as the page', { page: Number.NaN }, {}],
    ['a page that is not a number', { page: 'abc' }, {}],
    ['a page in exponent form', { page: '1e1' }, {}],
    ['a page in hex form', { page: '0x2' }, {}],
    ['a page with a space', { page: ' 2' }, {}],
    ['a page with a decimal tail', { page: '2.0' }, {}],

    [
      'every field typed',
      { q: ' react ', city: 2, salaryFrom: 0, remote: true, page: 3 },
      { q: 'react', city: 2, salaryFrom: 0, remote: true, page: 3 },
    ],
    [
      'every field as the URL writes it',
      { q: 'react', city: '2', salaryFrom: '0', remote: '1', page: '3' },
      { q: 'react', city: 2, salaryFrom: 0, remote: true, page: 3 },
    ],
    [
      'one bad field dropping alone',
      { q: 'react', city: 'abc', salaryFrom: '1000', remote: 'maybe', page: '0' },
      { q: 'react', salaryFrom: 1000 },
    ],
  ])('turns %s into its canonical form', (_label, raw, expected) => {
    const parsed = vacancyListParamsSchema.parse(raw);

    expect(parsed).toStrictEqual(expected);
  });

  it('parses what Object.fromEntries makes of a URL search string', () => {
    const raw = Object.fromEntries(new URLSearchParams('q=%20react%20&city=3&remote=1&page=2&x=y'));

    expect(vacancyListParamsSchema.parse(raw)).toStrictEqual({
      q: 'react',
      city: 3,
      remote: true,
      page: 2,
    });
  });

  it('is idempotent, so a parsed result is its own canonical form', () => {
    const once = vacancyListParamsSchema.parse({ q: ' a ', city: '4', remote: '1', page: '5' });

    expect(vacancyListParamsSchema.parse(once)).toStrictEqual(once);
  });
});
