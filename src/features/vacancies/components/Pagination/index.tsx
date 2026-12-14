import { FIRST_PAGE } from '@/api/vacancies/listParams';
import { COPY } from '@/shared/copy';
import ArrowLeftIcon from '@/shared/icons/arrow-left.svg?react';
import ArrowRightIcon from '@/shared/icons/arrow-right.svg?react';

import { VACANCY_LIST_STATUS, type VacancyListState } from '../../lib/vacancyListState';
import { PageArrow } from './PageArrow';
import { PageNumbers } from './PageNumbers';

/** Props of the pagination row. */
interface PaginationProps {
  state: VacancyListState;
  /** Runs on a plain click of a link to another page, before the navigation. */
  onPageChange: () => void;
}

/**
 * The page links under the list: an arrow, the page numbers, an arrow. Nothing unless the list
 * shows a page of more than one.
 */
function Pagination({ state, onPageChange }: PaginationProps) {
  if (state.status !== VACANCY_LIST_STATUS.READY || state.pages <= FIRST_PAGE) {
    return null;
  }

  const { page: current, pages } = state;

  return (
    <nav aria-label={COPY.pagination.label}>
      {/* 320px leaves 288px: the narrow row fits only with a 4px gap and narrow ellipses. */}
      <ul className="flex flex-wrap items-center justify-center gap-1 md:gap-2">
        <li>
          <PageArrow
            icon={ArrowLeftIcon}
            label={COPY.pagination.previous}
            page={current - 1}
            isDisabled={current <= FIRST_PAGE}
            onPageChange={onPageChange}
          />
        </li>
        <PageNumbers current={current} pages={pages} onPageChange={onPageChange} />
        <li>
          <PageArrow
            icon={ArrowRightIcon}
            label={COPY.pagination.next}
            page={current + 1}
            isDisabled={current >= pages}
            onPageChange={onPageChange}
          />
        </li>
      </ul>
    </nav>
  );
}

export { Pagination };
