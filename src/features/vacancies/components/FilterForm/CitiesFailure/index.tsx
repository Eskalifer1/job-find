import { useId } from 'react';

import { COPY } from '@/shared/copy';

interface CitiesFailureProps {
  onRetry?: (() => void) | undefined;
  retryStatus?: string | undefined;
}

/** Its live region is always mounted, empty until a request fails or the retry changes state. */
function CitiesFailure({ onRetry, retryStatus }: CitiesFailureProps) {
  const errorId = useId();

  return (
    <div role="status">
      {onRetry ? (
        <p className="mt-2 flex flex-wrap items-center gap-x-3 text-muted">
          <span id={errorId}>{COPY.filters.citiesError}</span>
          <button
            type="button"
            aria-describedby={errorId}
            onClick={onRetry}
            className="min-h-11 font-semibold text-link underline hover:no-underline"
          >
            {COPY.list.retry}
          </button>
        </p>
      ) : (
        <span className="sr-only">{retryStatus}</span>
      )}
    </div>
  );
}

export { CitiesFailure };
