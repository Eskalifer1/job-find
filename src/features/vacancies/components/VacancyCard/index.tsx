import type { Vacancy } from '@/api/vacancies/vacancySchema';
import { cn } from '@/shared/lib/cn';

import { CARD_CLASSES } from '../../lib/cardClasses';
import { CompanyLogo } from '../CompanyLogo';
import { FavoriteButton } from '../FavoriteButton';
import { CardHeader } from './CardHeader';
import { CardMeta } from './CardMeta';
import { PublishedDate } from './PublishedDate';
import { TagList } from './TagList';

/** Props of the vacancy card. */
interface VacancyCardProps {
  vacancy: Vacancy;
  /** The moment dates are read against; the caller owns the clock so tests can pin it. */
  now: Date;
  /** The card still shows the previous search result, so its surface is dimmed. */
  isPlaceholderData?: boolean;
}

/**
 * One vacancy as a card: the grid its parts sit in. The whole card opens the details through the
 * title's stretched link; the heart and any other control sit above it.
 */
function VacancyCard({ vacancy, now, isPlaceholderData = false }: VacancyCardProps) {
  const {
    id,
    title,
    company,
    city,
    remote,
    salary,
    tags,
    isHot,
    isClosed,
    isFavorite,
    publishedAt,
  } = vacancy;

  return (
    <article
      className={cn(
        'relative grid grid-cols-[3rem_minmax(0,1fr)_auto] gap-x-3 hover:border-ink/30 hover:shadow-md has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-link has-[a:focus-visible]:outline-offset-2 motion-safe:transition-[background-color,border-color,box-shadow] md:grid-cols-[3.5rem_minmax(0,1fr)_auto] md:grid-rows-[auto_auto_auto_1fr] md:gap-x-4',
        CARD_CLASSES.SURFACE,
        CARD_CLASSES.PADDING,
        // Dimming the entire card reduces text and focus indicator contrast.
        isPlaceholderData && 'border-line/70 bg-surface/70',
      )}
    >
      <div className="col-start-1 row-span-2 row-start-1 self-start md:row-span-4">
        <CompanyLogo name={company.name} logo={company.logo} isClosed={isClosed} />
      </div>
      <CardHeader
        id={id}
        title={title}
        companyName={company.name}
        isHot={isHot}
        isClosed={isClosed}
      />
      <CardMeta city={city} remote={remote} salary={salary} isClosed={isClosed} />
      {tags.length ? (
        <div className="col-span-full row-start-6 mt-3 min-w-0 md:col-span-1 md:col-start-2 md:row-start-4 md:mt-2">
          <TagList tags={tags} />
        </div>
      ) : null}
      <div className="contents md:col-start-3 md:row-span-4 md:row-start-1 md:flex md:flex-col md:items-end md:justify-between">
        <div className="col-start-3 row-span-2 row-start-1 self-start md:self-auto">
          <FavoriteButton id={id} title={title} isFavorite={isFavorite} />
        </div>
        <PublishedDate publishedAt={publishedAt} now={now} />
      </div>
    </article>
  );
}

export { VacancyCard };
