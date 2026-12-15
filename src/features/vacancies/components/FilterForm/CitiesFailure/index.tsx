import { useId } from 'react';

import { COPY } from '@/shared/copy';

/** Props of the cities failure line. */
interface CitiesFailureProps {
  /** Set while the cities request has failed: the line shows, and its button calls this. */
  onRetry?: (() => void) | undefined;
  /** Loading or completion announcement after a retry; omitted during the initial request. */
  retryStatus?: string | undefined;
}

/**
 * The line under the filter form when the cities did not load, with a text button to ask again.
 * Its live region is always mounted, empty until a request fails or the retry changes state.
 */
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
