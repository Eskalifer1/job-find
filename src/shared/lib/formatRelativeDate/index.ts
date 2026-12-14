import { KYIV_TIME_ZONE } from '@/shared/constants/timeZone';
import { COPY } from '@/shared/copy';

const MS_PER_MINUTE = 60_000;
const MINUTES_PER_HOUR = 60;
const HOURS_PER_DAY = 24;
const MS_PER_DAY = HOURS_PER_DAY * MINUTES_PER_HOUR * MS_PER_MINUTE;
// Past this many calendar days a date reads as "28 листопада" instead of "N днів тому".
const MAX_RELATIVE_DAYS = 7;

const KYIV_DAY_PARTS = new Intl.DateTimeFormat('en-CA', {
  timeZone: KYIV_TIME_ZONE,
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
});
const DAY_AND_MONTH = new Intl.DateTimeFormat('uk', {
  timeZone: KYIV_TIME_ZONE,
  day: 'numeric',
  month: 'long',
});
const DAY_MONTH_AND_YEAR = new Intl.DateTimeFormat('uk', {
  timeZone: KYIV_TIME_ZONE,
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});
/** A calendar day in Kyiv: its year, and a number that two days subtract. */
interface KyivDay {
  year: number;
  /** Whole days since 1970-01-01 of the Kyiv calendar date, so two days subtract. */
  dayNumber: number;
}

function toKyivDay(date: Date): KyivDay {
  const parts = KYIV_DAY_PARTS.formatToParts(date);
  const readKyivDatePart = (type: Intl.DateTimeFormatPartTypes): number =>
    Number(parts.find((part) => part.type === type)?.value);
  const year = readKyivDatePart('year');

  return {
    year,
    dayNumber: Date.UTC(year, readKyivDatePart('month') - 1, readKyivDatePart('day')) / MS_PER_DAY,
  };
}

/**
 * Reads how long ago `publishedAt` was, in Ukrainian: "щойно", "N хвилин тому", "N годин тому",
 * "вчора", "N днів тому" up to 7 days, then "28 листопада" (with the year when it differs from
 * `now`'s). Calendar days count in Kyiv whatever the browser's zone; "вчора" needs the previous
 * Kyiv day and at least 24 hours, so a 23 hour old date across midnight stays in hours.
 * @param publishedAt ISO date-time string
 * @param now taken as an argument so a test pins it; a date after `now` reads "щойно"
 */
function formatRelativeDate(publishedAt: string, now: Date): string {
  const published = new Date(publishedAt);
  const elapsedMinutes = Math.floor((now.getTime() - published.getTime()) / MS_PER_MINUTE);

  if (elapsedMinutes < 1) {
    return COPY.date.justNow;
  }
  if (elapsedMinutes < MINUTES_PER_HOUR) {
    return COPY.date.minutesAgo(elapsedMinutes);
  }

  const elapsedHours = Math.floor(elapsedMinutes / MINUTES_PER_HOUR);

  if (elapsedHours < HOURS_PER_DAY) {
    return COPY.date.hoursAgo(elapsedHours);
  }

  const publishedDay = toKyivDay(published);
  const today = toKyivDay(now);
  const calendarDays = today.dayNumber - publishedDay.dayNumber;

  // A 25 hour day (Kyiv's clocks go back) can hold a date 24 hours old: still today, so in hours.
  if (calendarDays < 1) {
    return COPY.date.hoursAgo(elapsedHours);
  }
  if (calendarDays === 1) {
    return COPY.date.yesterday;
  }
  if (calendarDays <= MAX_RELATIVE_DAYS) {
    return COPY.date.daysAgo(calendarDays);
  }

  return publishedDay.year === today.year
    ? DAY_AND_MONTH.format(published)
    : DAY_MONTH_AND_YEAR.format(published);
}

export { formatRelativeDate };
