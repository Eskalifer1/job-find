import { useFocusBeforeAction } from '@/shared/hooks/useFocusBeforeAction';

import { VACANCY_LIST_STATUS, type VacancyListState } from '../../lib/vacancyListState';
import { ListMessage } from './ListMessage';
import { SkeletonList } from './SkeletonList';
import { VacancyCards } from './VacancyCards';

/** Props of the list region. */
interface VacancyListProps {
  state: VacancyListState;
  onRetry: () => void;
}

/**
 * The list region in every state it can be in: skeleton cards on first load, the cards (dimmed
 * while the previous page stays on screen), the empty block and the error block with its retry.
 */
function VacancyList({ state, onRetry }: VacancyListProps) {
  // The retry button unmounts as the list reloads; focus moves to the region instead of the body.
  const { targetRef, runAction: retryAndKeepFocus } = useFocusBeforeAction<HTMLDivElement>(onRetry);
  const isBusy = state.status === VACANCY_LIST_STATUS.LOADING || state.isPlaceholderData;

  return (
    <div>
      {/* A focus target for retry, not a tab stop, so it draws no ring of its own. */}
      <div ref={targetRef} aria-busy={isBusy} tabIndex={-1} className="outline-none">
        {state.status === VACANCY_LIST_STATUS.LOADING ? <SkeletonList /> : null}
        {state.status === VACANCY_LIST_STATUS.READY ? (
          <VacancyCards items={state.items} isPlaceholderData={state.isPlaceholderData} />
        ) : null}
      </div>
      {/* Outside the busy region, which a screen reader may hold back; mounted in every state. */}
      <div role="status">
        <ListMessage state={state} onRetry={retryAndKeepFocus} />
      </div>
    </div>
  );
}

export { VacancyList };
