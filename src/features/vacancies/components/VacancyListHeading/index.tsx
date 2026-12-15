import type { Ref } from 'react';

import { ResetFiltersLink } from '../ResetFiltersLink';

interface VacancyListHeadingProps {
  text: string;
  headingRef: Ref<HTMLHeadingElement>;
  showReset: boolean;
}

/**
 * From `sm:` the row keeps the link's 44px height, so the link appearing moves nothing below.
 */
function VacancyListHeading({ text, headingRef, showReset }: VacancyListHeadingProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 sm:min-h-11">
      <h1 ref={headingRef} tabIndex={-1} className="font-semibold text-page-title">
        {text}
      </h1>
      {showReset ? <ResetFiltersLink /> : null}
    </div>
  );
}

export { VacancyListHeading };
