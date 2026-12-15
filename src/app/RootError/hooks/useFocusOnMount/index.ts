import { type RefObject, useEffect, useRef } from 'react';

function useFocusOnMount(): RefObject<HTMLHeadingElement | null> {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return headingRef;
}

export { useFocusOnMount };
