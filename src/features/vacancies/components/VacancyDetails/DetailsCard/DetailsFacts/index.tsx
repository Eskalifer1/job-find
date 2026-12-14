import type { Vacancy } from '@/api/vacancies/vacancySchema';
import { COPY } from '@/shared/copy';
import MapPinIcon from '@/shared/icons/map-pin.svg?react';
import { cn } from '@/shared/lib/cn';
import { formatAbsoluteDate } from '@/shared/lib/formatAbsoluteDate';

import { CARD_CLASSES } from '../../../../lib/cardClasses';
import { formatLocationLine } from '../../../../lib/formatLocationLine';
import { formatSalaryLine } from '../../../../lib/formatSalaryLine';
import { Fact } from './Fact';

/** Props of the facts row. */
interface DetailsFactsProps {
  city: Vacancy['city'];
  remote: Vacancy['remote'];
  salary: Vacancy['salary'];
  publishedAt: Vacancy['publishedAt'];
  isClosed: Vacancy['isClosed'];
}

/** The city, the salary and the publication date; a fact with no value is not drawn. */
function DetailsFacts({ city, remote, salary, publishedAt, isClosed }: DetailsFactsProps) {
  const locationLine = formatLocationLine(city, remote);
  const salaryLine = formatSalaryLine(salary);

  return (
    <dl className="flex flex-col gap-4 md:flex-row md:flex-wrap md:gap-x-12">
      {locationLine ? (
        <Fact label={COPY.details.factCity} valueClassName="flex items-center gap-1">
          <MapPinIcon className="size-4 shrink-0" />
          <span className="min-w-0">{locationLine}</span>
        </Fact>
      ) : null}
      {salaryLine ? (
        <Fact
          label={COPY.details.factSalary}
          valueClassName={cn(isClosed && CARD_CLASSES.CLOSED_TEXT)}
        >
          {salaryLine}
        </Fact>
      ) : null}
      <Fact label={COPY.details.factPublished}>
        <time dateTime={publishedAt}>{formatAbsoluteDate(publishedAt)}</time>
      </Fact>
    </dl>
  );
}

export { DetailsFacts };
