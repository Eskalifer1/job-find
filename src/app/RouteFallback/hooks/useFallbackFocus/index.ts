import { type RefObject, useLayoutEffect, useRef } from 'react';

import { useOutletContext } from 'react-router';

/** Hands focus to the surviving route container if the lazy chunk replaces a focused fallback. */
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
