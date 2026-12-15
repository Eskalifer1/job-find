import type { Vacancy } from '@/api/vacancies/vacancySchema';
import { cn } from '@/shared/lib/cn';

import { CARD_CLASSES } from '../../../../lib/cardClasses';
import { Badges } from '../../../Badges';
import { CompanyLogo } from '../../../CompanyLogo';
import { FavoriteToggle } from '../../../FavoriteToggle';

/** Props of the details header. */
interface DetailsHeaderProps {
  id: Vacancy['id'];
  title: Vacancy['title'];
  company: Vacancy['company'];
  isHot: Vacancy['isHot'];
  isClosed: Vacancy['isClosed'];
  isFavorite: Vacancy['isFavorite'];
}

/**
 * The logo, the title in full (the page's `<h1>`), the company and the badges, with the save
 * toggle beside them from `md:` and full width under them on a phone.
 */
function DetailsHeader({ id, title, company, isHot, isClosed, isFavorite }: DetailsHeaderProps) {
  return (
    <header className="flex flex-col gap-4 md:flex-row md:gap-5">
      <div className="flex min-w-0 gap-4 md:flex-1">
        <CompanyLogo name={company.name} logo={company.logo} isClosed={isClosed} size="details" />
        <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
          <h1
            className={cn(
              'max-w-full wrap-anywhere font-semibold text-details-title-mobile text-ink md:text-page-title',
              isClosed && CARD_CLASSES.CLOSED_TEXT,
            )}
          >
            {title}
          </h1>
          <p className="max-w-full wrap-anywhere text-card-salary text-muted md:text-details-company">
            {company.name}
          </p>
          <Badges isHot={isHot} isClosed={isClosed} />
        </div>
      </div>
      <div className="md:shrink-0">
        <FavoriteToggle id={id} isFavorite={isFavorite} />
      </div>
    </header>
  );
}

export { DetailsHeader };
