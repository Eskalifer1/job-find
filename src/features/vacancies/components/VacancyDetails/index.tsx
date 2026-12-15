import { COPY } from '@/shared/copy';
import { useFocusAfterRemoval } from '@/shared/hooks/useFocusAfterRemoval';
import { useFocusBeforeAction } from '@/shared/hooks/useFocusBeforeAction';
import { useHasMounted } from '@/shared/hooks/useHasMounted';

import { FavoritePlaceholderContext } from '../../lib/FavoritePlaceholderContext';
import { VACANCY_DETAIL_STATUS, type VacancyDetailState } from '../../lib/vacancyDetailState';
import { BackToListLink } from '../BackToListLink';
import { VacancyDetailsSkeleton } from '../VacancyDetailsSkeleton';
import { VacancyNotFound } from '../VacancyNotFound';
import { DetailsCard } from './DetailsCard';
import { DetailsError } from './DetailsError';

/** Props of the details region. */
interface VacancyDetailsProps {
  state: VacancyDetailState;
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
  const {
    targetRef,
    runAction: retryWithFocus,
    focusTarget,
  } = useFocusBeforeAction<HTMLDivElement>(onRetry);
  const focusHandlers = useFocusAfterRemoval(focusTarget);
  const isBusy = state.status === VACANCY_DETAIL_STATUS.LOADING || state.isPlaceholderData;

  return (
    <div {...focusHandlers} className="flex flex-col gap-4 md:gap-6">
      {state.status === VACANCY_DETAIL_STATUS.NOT_FOUND ? null : <BackToListLink />}
      <div ref={targetRef} tabIndex={-1} className="rounded-control">
        <div aria-busy={isBusy}>
          {state.status === VACANCY_DETAIL_STATUS.LOADING ? <VacancyDetailsSkeleton /> : null}
          {state.status === VACANCY_DETAIL_STATUS.READY ? (
            <FavoritePlaceholderContext value={state.isPlaceholderData}>
              <DetailsCard vacancy={state.vacancy} />
            </FavoritePlaceholderContext>
          ) : null}
        </div>
        {/* Outside the busy region, which a screen reader may hold back; mounted in every state. */}
        <div role="status">
          {hasMounted && isBusy ? <span className="sr-only">{COPY.details.loading}</span> : null}
          {hasMounted && !isBusy && state.status === VACANCY_DETAIL_STATUS.READY ? (
            <span className="sr-only">{COPY.details.loaded(state.vacancy.title)}</span>
          ) : null}
          {hasMounted && state.status === VACANCY_DETAIL_STATUS.ERROR ? (
            <DetailsError onRetry={retryWithFocus} />
          ) : null}
          {hasMounted && state.status === VACANCY_DETAIL_STATUS.NOT_FOUND ? (
            <VacancyNotFound />
          ) : null}
        </div>
      </div>
    </div>
  );
}

export { VacancyDetails };
