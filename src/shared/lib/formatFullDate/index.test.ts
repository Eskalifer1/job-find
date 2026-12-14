import { describe, expect, it } from 'vitest';

import { formatFullDate } from '.';

describe('formatFullDate', () => {
  it.each([
    ['winter time (UTC+2)', '2024-11-28T10:00:00Z', '28 листопада 2024 р. о 12:00'],
    ['summer time (UTC+3)', '2024-07-01T10:00:00Z', '1 липня 2024 р. о 13:00'],
  ])('writes the date and time in Kyiv time in %s', (_name, publishedAt, expected) => {
    expect(formatFullDate(publishedAt)).toBe(expected);
  });
});
