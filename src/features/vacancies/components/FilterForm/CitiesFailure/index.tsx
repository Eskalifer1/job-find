import { COPY } from '@/shared/copy';

/** Props of the cities failure line. */
interface CitiesFailureProps {
  /** Set while the cities request has failed: the line shows, and its button calls this. */
  onRetry?: (() => void) | undefined;
}

/**
 * The line under the filter form when the cities did not load, with a text button to ask again.
 * Its live region is always mounted, empty until there is a failure to announce.
 */
function CitiesFailure({ onRetry }: CitiesFailureProps) {
  return (
    <div role="status">
      {onRetry ? (
        <p className="mt-2 flex flex-wrap items-center gap-x-3 text-muted">
          {COPY.filters.citiesError}
          <button
            type="button"
            onClick={onRetry}
            className="min-h-11 font-semibold text-link underline hover:no-underline"
          >
            {COPY.list.retry}
          </button>
        </p>
      ) : null}
    </div>
  );
}

export { CitiesFailure };
