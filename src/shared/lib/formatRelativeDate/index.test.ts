import { describe, expect, it } from 'vitest';

import { formatRelativeDate } from '.';

const NOW = new Date('2026-12-12T12:00:00Z');

describe('formatRelativeDate', () => {
  it.each([
    ['a future date', '2026-12-12T12:05:00Z', 'щойно'],
    ['30 seconds ago', '2026-12-12T11:59:30Z', 'щойно'],
    ['1 minute ago', '2026-12-12T11:59:00Z', '1 хвилину тому'],
    ['5 minutes ago', '2026-12-12T11:55:00Z', '5 хвилин тому'],
    ['59 minutes ago', '2026-12-12T11:01:00Z', '59 хвилин тому'],
    ['1 hour ago', '2026-12-12T11:00:00Z', '1 годину тому'],
    ['3 hours ago', '2026-12-12T09:00:00Z', '3 години тому'],
    ['exactly 24 hours ago', '2026-12-11T12:00:00Z', 'вчора'],
    ['25 hours ago', '2026-12-11T11:00:00Z', 'вчора'],
    ['2 days ago', '2026-12-10T12:00:00Z', '2 дні тому'],
    ['7 days ago', '2026-12-05T12:00:00Z', '7 днів тому'],
    ['8 days ago', '2026-12-04T12:00:00Z', '4 грудня'],
    ['the same day last year', '2025-12-12T12:00:00Z', '12 грудня 2025 р.'],
    ['a date in November last year', '2025-11-28T10:00:00Z', '28 листопада 2025 р.'],
  ])('reads %s', (_name, publishedAt, expected) => {
    expect(formatRelativeDate(publishedAt, NOW)).toBe(expected);
  });

  it('keeps a 23 hour old date across Kyiv midnight in hours', () => {
    const justAfterMidnight = new Date('2026-12-12T01:00:00Z');

    expect(formatRelativeDate('2026-12-11T02:00:00Z', justAfterMidnight)).toBe('23 години тому');
  });

  it('keeps a date 24 hours old in hours on the 25 hour day Kyiv sets its clocks back', () => {
    const lateEvening = new Date('2026-10-25T21:30:00Z');

    expect(formatRelativeDate('2026-10-24T21:15:00Z', lateEvening)).toBe('24 години тому');
  });

  it('counts Kyiv calendar days, not UTC days', () => {
    const lateEvening = new Date('2026-12-12T21:30:00Z');

    expect(formatRelativeDate('2026-12-10T22:30:00Z', lateEvening)).toBe('вчора');
  });

  it('does not add the year when the Kyiv year is the same as now', () => {
    const march = new Date('2026-03-01T12:00:00Z');

    expect(formatRelativeDate('2025-12-31T22:30:00Z', march)).toBe('1 січня');
  });
});
