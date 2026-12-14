import { COPY } from '@/shared/copy';
import { cn } from '@/shared/lib/cn';

import { paginationRange } from '../../../lib/paginationRange';
import { PageLink } from '../../PageLink';

/** Props of the page numbers. */
interface PageNumbersProps {
  /** The page on screen, from 1. */
  current: number;
  /** How many pages there are. */
  pages: number;
  /** Runs on a plain click of a link, before the navigation. */
  onPageChange: () => void;
}

/**
 * The page numbers and the ellipses between them, as list items of the pagination row. Below `md:`
 * it draws first, current and last; from it, two around the current.
 */
function PageNumbers({ current, pages, onPageChange }: PageNumbersProps) {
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
          onPageChange={onPageChange}
          className="inline-flex h-11 min-w-11 items-center justify-center rounded-control hover:bg-surface aria-[current=page]:border-2 aria-[current=page]:border-ink aria-[current=page]:bg-surface motion-safe:transition-colors"
        >
          {page}
        </PageLink>
      )}
    </li>
  ));
}

export { PageNumbers };
