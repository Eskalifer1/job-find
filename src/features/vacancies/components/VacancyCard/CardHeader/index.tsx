import type { Vacancy } from '@/api/vacancies/vacancySchema';

import { Badges } from '../../Badges';
import { VacancyTitle } from './VacancyTitle';

/** Props of the card header. */
interface CardHeaderProps {
  id: Vacancy['id'];
  title: Vacancy['title'];
  companyName: Vacancy['company']['name'];
  isHot: Vacancy['isHot'];
  isClosed: Vacancy['isClosed'];
}

/**
 * The card's title, company and badges, in the order a phone draws and a screen reader reads them.
 * On a phone each takes its own grid row (`contents` hands them to the card's grid); from `md:`
 * they flow in one wrapping row where `order` puts the badges beside the title and the company
 * wrapping under them.
 */
function CardHeader({ id, title, companyName, isHot, isClosed }: CardHeaderProps) {
  return (
    <div className="contents md:col-start-2 md:row-start-1 md:flex md:flex-wrap md:items-center md:gap-x-2.5 md:gap-y-0.5">
      <VacancyTitle id={id} title={title} isClosed={isClosed} />
      <p className="col-start-2 row-start-2 mt-0.5 min-w-0 break-words text-card-body text-muted md:order-2 md:mt-0 md:basis-full">
        {companyName}
      </p>
      <Badges
        isHot={isHot}
        isClosed={isClosed}
        className="col-span-full row-start-3 mt-3 md:order-1 md:mt-0"
      />
    </div>
  );
}

export { CardHeader };
