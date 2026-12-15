import type { Vacancy } from '@/api/vacancies/vacancySchema';
import { cn } from '@/shared/lib/cn';

import { VACANCY_BADGES } from '../../lib/vacancyBadges';
import { Badge } from '../Badge';

interface BadgesProps {
  isHot: Vacancy['isHot'];
  isClosed: Vacancy['isClosed'];
  className?: string;
}

function Badges({ isHot, isClosed, className }: BadgesProps) {
  if (!isHot && !isClosed) {
    return null;
  }

  return (
    <div className={cn('flex flex-wrap items-center gap-2.5', className)}>
      {isHot ? <Badge {...VACANCY_BADGES.isHot} /> : null}
      {isClosed ? <Badge {...VACANCY_BADGES.isClosed} /> : null}
    </div>
  );
}

export { Badges };
