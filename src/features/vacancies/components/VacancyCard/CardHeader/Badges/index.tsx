import type { Vacancy } from '@/api/vacancies/vacancySchema';

import { VACANCY_BADGES } from '../../../../lib/vacancyBadges';
import { Badge } from './Badge';

/** Props of the badge row. */
interface BadgesProps {
  isHot: Vacancy['isHot'];
  isClosed: Vacancy['isClosed'];
}

/**
 * The row of status badges, beside the title on desktop and under the company on a phone;
 * nothing at all for an ordinary vacancy.
 */
function Badges({ isHot, isClosed }: BadgesProps) {
  if (!isHot && !isClosed) {
    return null;
  }

  return (
    <div className="col-span-full row-start-3 mt-3 flex flex-wrap items-center gap-2.5 md:order-1 md:mt-0">
      {isHot ? <Badge {...VACANCY_BADGES.isHot} /> : null}
      {isClosed ? <Badge {...VACANCY_BADGES.isClosed} /> : null}
    </div>
  );
}

export { Badges };
