import { useHasMounted } from '@/shared/hooks/useHasMounted';

import { VACANCY_LIST_STATUS, type VacancyListState } from '../../lib/vacancyListState';
import { ListMessage } from './ListMessage';
import { SkeletonList } from './SkeletonList';
import { VacancyCards } from './VacancyCards';

/** Props of the list region. */
interface VacancyListProps {
  state: VacancyListState;
}

/**
 * The list region in every state it can be in: skeleton cards on first load, the cards (dimmed
 * while the previous page stays on screen), the empty and out of range blocks and the error block
 * with its retry.
 */
function VacancyList({ state }: VacancyListProps) {
  // Empty at first mount, so the text that follows is a change a screen reader announces.
  const hasMounted = useHasMounted();
  const isBusy = state.status === VACANCY_LIST_STATUS.LOADING || state.isPlaceholderData;

  return (
    <div>
      <div aria-busy={isBusy}>
        {state.status === VACANCY_LIST_STATUS.LOADING ? <SkeletonList /> : null}
        {state.status === VACANCY_LIST_STATUS.READY ? (
          <VacancyCards items={state.items} isPlaceholderData={state.isPlaceholderData} />
        ) : null}
      </div>
      {/* Outside the busy region, which a screen reader may hold back; mounted in every state. */}
      <div role="status">{hasMounted ? <ListMessage state={state} /> : null}</div>
    </div>
  );
}

export { VacancyList };
