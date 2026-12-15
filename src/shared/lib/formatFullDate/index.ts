import { KYIV_TIME_ZONE } from '@/shared/constants/timeZone';

const DATE_AND_TIME = new Intl.DateTimeFormat('uk', {
  timeZone: KYIV_TIME_ZONE,
  dateStyle: 'long',
  timeStyle: 'short',
});

function formatFullDate(publishedAt: string): string {
  return DATE_AND_TIME.format(new Date(publishedAt));
}

export { formatFullDate };
