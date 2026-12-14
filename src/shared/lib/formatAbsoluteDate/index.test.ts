import { describe, expect, it } from 'vitest';

import { formatAbsoluteDate } from '.';

describe('formatAbsoluteDate', () => {
  it.each([
    ['winter time (UTC+2)', '2026-11-28T10:00:00Z', '28 листопада 2026'],
    ['summer time (UTC+3)', '2026-07-01T10:00:00Z', '1 липня 2026'],
    ['a two-digit day', '2026-12-15T09:30:00Z', '15 грудня 2026'],
    ['the last minute of the Kyiv day in winter', '2026-11-28T21:59:00Z', '28 листопада 2026'],
    [
      'the first minute of the next Kyiv day in winter',
      '2026-11-28T22:00:00Z',
      '29 листопада 2026',
    ],
    ['an offset-carrying timestamp', '2026-11-28T23:30:00-05:00', '29 листопада 2026'],
    ['New Year in Kyiv, still the old year in UTC', '2026-12-31T22:30:00Z', '1 січня 2027'],
  ])(
    'writes the Kyiv calendar date without a trailing year mark: %s',
    (_name, publishedAt, expected) => {
      expect(formatAbsoluteDate(publishedAt)).toBe(expected);
    },
  );
});
