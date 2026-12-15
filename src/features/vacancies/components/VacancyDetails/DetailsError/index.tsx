import { COPY } from '@/shared/copy';
import { cn } from '@/shared/lib/cn';

import { ACTION_CLASSES } from '../../../lib/actionClasses';
import { MessageBlock } from '../../MessageBlock';

interface DetailsErrorProps {
  onRetry: () => void;
}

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
