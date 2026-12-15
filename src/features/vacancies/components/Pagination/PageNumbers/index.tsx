import { COPY } from '@/shared/copy';
import { cn } from '@/shared/lib/cn';

import { paginationRange } from '../../../lib/paginationRange';
import { PageLink } from '../../PageLink';

interface PageNumbersProps {
  current: number;
  pages: number;
}

function PageNumbers({ current, pages }: PageNumbersProps) {
  return paginationRange(current, pages).map(({ position, page, isNarrow, isWide }) => (
    <li
      key={position}
      aria-hidden={page === null ? true : undefined}
      className={cn(!isNarrow && 'hidden md:block', !isWide && 'md:hidden')}
    >
      {page === null ? (
        <span className="block w-4 text-center md:w-11">…</span>
      ) : (
        <PageLink
          page={page}
          isCurrent={page === current}
          label={COPY.pagination.page(page)}
          className="inline-flex h-11 min-w-11 items-center justify-center rounded-control hover:bg-surface aria-[current=page]:border-2 aria-[current=page]:border-ink aria-[current=page]:bg-surface motion-safe:transition-colors"
        >
          {page}
        </PageLink>
      )}
    </li>
  ));
}

export { PageNumbers };
