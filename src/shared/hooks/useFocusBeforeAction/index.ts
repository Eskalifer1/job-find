import { type RefObject, useRef } from 'react';

interface UseFocusBeforeActionResult<TElement extends HTMLElement> {
  /** It needs `tabIndex={-1}` to receive focus. */
  targetRef: RefObject<TElement | null>;
  runAction: () => void;
  focusTarget: () => void;
}

/**
 * For an action whose own control unmounts as it runs: focus moves to a region that survives,
 * instead of dropping to the document body (WCAG 2.4.3).
 */
function useFocusBeforeAction<TElement extends HTMLElement>(
  action: () => void,
): UseFocusBeforeActionResult<TElement> {
  const targetRef = useRef<TElement>(null);

  const focusTarget = (): void => {
    targetRef.current?.focus();
  };

  const runAction = (): void => {
    focusTarget();
    action();
  };

  return { targetRef, runAction, focusTarget };
}

export { useFocusBeforeAction };
