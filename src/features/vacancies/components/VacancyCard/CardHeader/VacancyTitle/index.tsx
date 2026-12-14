import { Link } from 'react-router';

import type { Vacancy } from '@/api/vacancies/vacancySchema';
import { vacancyPath } from '@/shared/constants/routes';
import { cn } from '@/shared/lib/cn';

import { usePrefetchVacancyDetail } from '../../../../hooks/usePrefetchVacancyDetail';
import { CARD_CLASSES } from '../../../../lib/cardClasses';
import { FROM_LIST_STATE } from '../../../../lib/fromListState';

/** Props of the card title. */
interface VacancyTitleProps {
  id: Vacancy['id'];
  title: Vacancy['title'];
  isClosed: Vacancy['isClosed'];
}

/** The card's heading: a link to the details whose stretched `::after` makes the whole card hit. */
function VacancyTitle({ id, title, isClosed }: VacancyTitleProps) {
  const prefetchDetail = usePrefetchVacancyDetail();

  return (
    <h2
      className={cn(
        'col-start-2 row-start-1 line-clamp-2 min-w-0 break-words font-semibold text-card-title-mobile text-link md:text-card-title',
        isClosed && CARD_CLASSES.CLOSED_TEXT,
      )}
    >
      <Link
        to={vacancyPath(id)}
        state={FROM_LIST_STATE}
        title={title}
        className="after:absolute after:inset-0 hover:underline focus-visible:outline-none"
        onMouseEnter={() => prefetchDetail(id)}
        onFocus={() => prefetchDetail(id)}
      >
        {title}
      </Link>
    </h2>
  );
}

export { VacancyTitle };
