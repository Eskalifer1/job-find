import type { Vacancy } from '@/api/vacancies/vacancySchema';
import { formatFullDate } from '@/shared/lib/formatFullDate';
import { formatRelativeDate } from '@/shared/lib/formatRelativeDate';

interface PublishedDateProps {
  publishedAt: Vacancy['publishedAt'];
  /** The caller owns the clock so tests can pin it. */
  now: Date;
}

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
