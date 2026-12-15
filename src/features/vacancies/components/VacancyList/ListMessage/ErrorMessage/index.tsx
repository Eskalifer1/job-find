import { useId } from 'react';

import { COPY } from '@/shared/copy';
import { cn } from '@/shared/lib/cn';

import { useVacancyListActions } from '../../../../hooks/useVacancyListActions';
import { ACTION_CLASSES } from '../../../../lib/actionClasses';
import { MessageBlock } from '../../../MessageBlock';

/** The list failed to load: what happened and a button to ask again. */
function ErrorMessage() {
  const errorId = useId();
  const { retryList } = useVacancyListActions();

  return (
    <MessageBlock>
      <p id={errorId} className="text-ink">
        {COPY.list.errorMessage}
      </p>
      <button
        type="button"
        aria-describedby={errorId}
        onClick={retryList}
        className={cn(ACTION_CLASSES.BASE, ACTION_CLASSES.PRIMARY)}
      >
        {COPY.list.retry}
      </button>
    </MessageBlock>
  );
}

export { ErrorMessage };
