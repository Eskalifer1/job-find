import type { Vacancy } from '@/api/vacancies/vacancySchema';
import { formatFullDate } from '@/shared/lib/formatFullDate';
import { formatRelativeDate } from '@/shared/lib/formatRelativeDate';

/** Props of the published date. */
interface PublishedDateProps {
  publishedAt: Vacancy['publishedAt'];
  /** The moment the date is read against; the caller owns the clock so tests can pin it. */
  now: Date;
}

/** When the vacancy was published: "5 хвилин тому", with the full Kyiv date in a tooltip. */
function PublishedDate({ publishedAt, now }: PublishedDateProps) {
  return (
    <time
      dateTime={publishedAt}
      title={formatFullDate(publishedAt)}
      className="relative z-10 col-span-full row-start-7 mt-3 justify-self-start text-card-date text-meta md:mt-0"
    >
      {formatRelativeDate(publishedAt, now)}
    </time>
  );
}

export { PublishedDate };
