import { type RefObject, useEffect, useRef } from 'react';

/** Sends focus to the error heading when the boundary replaces the application shell. */
function useFocusOnMount(): RefObject<HTMLHeadingElement | null> {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return headingRef;
}

export { useFocusOnMount };
