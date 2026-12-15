import type { Vacancy } from '@/api/vacancies/vacancySchema';
import { cn } from '@/shared/lib/cn';

import { CARD_CLASSES } from '../../../lib/cardClasses';
import { splitDescription } from '../../../lib/splitDescription';
import { DetailsDescription } from './DetailsDescription';
import { DetailsFacts } from './DetailsFacts';
import { DetailsHeader } from './DetailsHeader';
import { DetailsTags } from './DetailsTags';

/** Props of the details card. */
interface DetailsCardProps {
  vacancy: Vacancy;
}

/** One vacancy in full: header, facts, all the tags and the description, divided as the mock draws. */
function DetailsCard({ vacancy }: DetailsCardProps) {
  const { title, company, city, remote, salary, tags, description } = vacancy;
  const paragraphs = splitDescription(description);

  return (
    <article className={cn('flex flex-col gap-5 p-5 md:gap-6 md:p-8', CARD_CLASSES.SURFACE)}>
      <DetailsHeader
        id={vacancy.id}
        title={title}
        company={company}
        isHot={vacancy.isHot}
        isClosed={vacancy.isClosed}
        isFavorite={vacancy.isFavorite}
      />
      <hr className="border-divider" />
      <DetailsFacts
        city={city}
        remote={remote}
        salary={salary}
        publishedAt={vacancy.publishedAt}
        isClosed={vacancy.isClosed}
      />
      {tags.length ? <DetailsTags tags={tags} /> : null}
      {paragraphs.length ? (
        <>
          <hr className="border-divider" />
          <DetailsDescription paragraphs={paragraphs} />
        </>
      ) : null}
    </article>
  );
}

export { DetailsCard };
