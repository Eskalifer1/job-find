import { COPY } from '@/shared/copy';
import { cn } from '@/shared/lib/cn';

import { CARD_CLASSES } from '../../../../lib/cardClasses';
import { MessageBlock } from '../MessageBlock';

/** Props of the error block. */
interface ErrorMessageProps {
  onRetry: () => void;
}

/** The list failed to load: what happened and a button to ask again. */
function ErrorMessage({ onRetry }: ErrorMessageProps) {
  return (
    <MessageBlock>
      <p className="text-ink">{COPY.list.errorMessage}</p>
      <button
        type="button"
        onClick={onRetry}
        className={cn(CARD_CLASSES.MESSAGE_ACTION, 'bg-accent text-surface hover:bg-accent-hover')}
      >
        {COPY.list.retry}
      </button>
    </MessageBlock>
  );
}

export { ErrorMessage };
