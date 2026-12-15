import { type RefObject, useLayoutEffect, useRef } from 'react';

import { useOutletContext } from 'react-router';

/** When the lazy chunk replaces a focused fallback, focus goes to the surviving route container. */
function useFallbackFocus(): RefObject<HTMLDivElement | null> {
  const routeRef = useOutletContext<RefObject<HTMLDivElement | null> | null>();
  const fallbackRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const fallback = fallbackRef.current;

    return () => {
      if (fallback?.contains(fallback.ownerDocument.activeElement)) {
        routeRef?.current?.focus({ preventScroll: true });
      }
    };
  }, [routeRef]);

  return fallbackRef;
}

export { useFallbackFocus };
