import { COPY } from '@/shared/copy';
import { cn } from '@/shared/lib/cn';

import { ACTION_CLASSES } from '../../../lib/actionClasses';
import { MessageBlock } from '../../MessageBlock';

/** Props of the details error block. */
interface DetailsErrorProps {
  onRetry: () => void;
}

/** The vacancy failed to load: what happened and a button to ask again. */
function DetailsError({ onRetry }: DetailsErrorProps) {
  return (
    <MessageBlock>
      <p className="text-ink">{COPY.details.errorMessage}</p>
      <button
        type="button"
        onClick={onRetry}
        className={cn(ACTION_CLASSES.BASE, ACTION_CLASSES.PRIMARY)}
      >
        {COPY.list.retry}
      </button>
    </MessageBlock>
  );
}

export { DetailsError };
