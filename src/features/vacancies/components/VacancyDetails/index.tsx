import { COPY } from '@/shared/copy';
import { useFocusBeforeAction } from '@/shared/hooks/useFocusBeforeAction';
import { useHasMounted } from '@/shared/hooks/useHasMounted';

import { FavoritePlaceholderContext } from '../../lib/FavoritePlaceholderContext';
import { type ShownVacancyDetailState, VACANCY_DETAIL_STATUS } from '../../lib/vacancyDetailState';
import { BackToListLink } from '../BackToListLink';
import { VacancyDetailsSkeleton } from '../VacancyDetailsSkeleton';
import { DetailsCard } from './DetailsCard';
import { DetailsError } from './DetailsError';

/** Props of the details region. */
interface VacancyDetailsProps {
  state: ShownVacancyDetailState;
  /** Asks the API again; the error block's retry button runs it after moving focus. */
  onRetry: () => void;
}

/**
 * One vacancy in every state it can be in: the list's copy or the answer, a skeleton on a direct
 * visit, or the error block with its retry. The back link is above all of them. The retry button
 * unmounts as the state changes, so focus moves first to the region that stays (WCAG 2.4.3).
 */
function VacancyDetails({ state, onRetry }: VacancyDetailsProps) {
  // Empty at first mount, so the text that follows is a change a screen reader announces.
  const hasMounted = useHasMounted();
  const { targetRef, runAction: retryWithFocus } = useFocusBeforeAction<HTMLDivElement>(onRetry);

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <BackToListLink />
      <div ref={targetRef} tabIndex={-1} className="outline-none">
        <div aria-busy={state.status === VACANCY_DETAIL_STATUS.LOADING || state.isPlaceholderData}>
          {state.status === VACANCY_DETAIL_STATUS.LOADING ? <VacancyDetailsSkeleton /> : null}
          {state.status === VACANCY_DETAIL_STATUS.READY ? (
            <FavoritePlaceholderContext value={state.isPlaceholderData}>
              <DetailsCard vacancy={state.vacancy} />
            </FavoritePlaceholderContext>
          ) : null}
        </div>
        {/* Outside the busy region, which a screen reader may hold back; mounted in every state. */}
        <div role="status">
          {hasMounted && state.status === VACANCY_DETAIL_STATUS.LOADING ? (
            <span className="sr-only">{COPY.details.loading}</span>
          ) : null}
          {hasMounted && state.status === VACANCY_DETAIL_STATUS.ERROR ? (
            <DetailsError onRetry={retryWithFocus} />
          ) : null}
        </div>
      </div>
    </div>
  );
}

export { VacancyDetails };
