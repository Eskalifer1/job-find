import { KYIV_TIME_ZONE } from '@/shared/constants/timeZone';

const DATE_PARTS = new Intl.DateTimeFormat('uk', {
  timeZone: KYIV_TIME_ZONE,
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

/**
 * The calendar date in Kyiv time as "28 листопада 2026", without the locale's "р." after the year.
 * Built from the formatter's parts, so the locale's own wording and word order are not patched.
 * @param publishedAt ISO date-time string
 */
function formatAbsoluteDate(publishedAt: string): string {
  const wanted = new Set<Intl.DateTimeFormatPartTypes>(['day', 'month', 'year']);

  return DATE_PARTS.formatToParts(new Date(publishedAt))
    .filter((part) => wanted.has(part.type))
    .map((part) => part.value)
    .join(' ');
}

export { formatAbsoluteDate };
