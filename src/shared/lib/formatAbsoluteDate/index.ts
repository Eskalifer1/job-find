import { KYIV_TIME_ZONE } from '@/shared/constants/timeZone';

const DATE_PARTS = new Intl.DateTimeFormat('uk', {
  timeZone: KYIV_TIME_ZONE,
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

/**
 * Drops the locale's "р." after the year by building from the formatter's parts, so its own wording
 * and word order are not patched.
 */
function formatAbsoluteDate(publishedAt: string): string {
  const wanted = new Set<Intl.DateTimeFormatPartTypes>(['day', 'month', 'year']);

  return DATE_PARTS.formatToParts(new Date(publishedAt))
    .filter((part) => wanted.has(part.type))
    .map((part) => part.value)
    .join(' ');
}

export { formatAbsoluteDate };
