import type { Ref } from 'react';

import { COPY } from '@/shared/copy';

import type { VacancyListState } from '../../lib/vacancyListState';
import { ResetFiltersLink } from '../ResetFiltersLink';

/** Props of the list heading. */
interface VacancyListHeadingProps {
  state: VacancyListState;
  /** Goes on the `<h1>`, which holds focus after a reset: the link and the filters it cleared are gone or unchanged. */
  headingRef: Ref<HTMLHeadingElement>;
  /** Whether to show the reset link: only while the URL holds a filter. */
  showReset: boolean;
  /** Runs on the reset link's plain click, before the navigation removes the link. */
  onResetClick: () => void;
}

/**
 * The page's `<h1>` — the result count once there is one, 0 included, the list's name otherwise —
 * with the reset link on its right while a filter is on; below `sm:` the link wraps under it. From
 * `sm:` the row keeps the link's 44px height, so the link appearing does not move what is below.
 */
function VacancyListHeading({
  state,
  headingRef,
  showReset,
  onResetClick,
}: VacancyListHeadingProps) {
  // Every state with an answer has a total; loading and failure have none.
  const text = state.total === null ? COPY.list.title : COPY.list.count(state.total);

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 sm:min-h-11">
      <h1 ref={headingRef} tabIndex={-1} className="font-semibold text-page-title">
        {text}
      </h1>
      {showReset ? <ResetFiltersLink onPlainClick={onResetClick} /> : null}
    </div>
  );
}

export { VacancyListHeading };
