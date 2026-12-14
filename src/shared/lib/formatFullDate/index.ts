import { KYIV_TIME_ZONE } from '@/shared/constants/timeZone';

const DATE_AND_TIME = new Intl.DateTimeFormat('uk', {
  timeZone: KYIV_TIME_ZONE,
  dateStyle: 'long',
  timeStyle: 'short',
});

/**
 * The full date and time in Kyiv time ("28 листопада 2024 р. о 12:00"), for a `title` tooltip.
 * @param publishedAt ISO date-time string
 */
function formatFullDate(publishedAt: string): string {
  return DATE_AND_TIME.format(new Date(publishedAt));
}

export { formatFullDate };
