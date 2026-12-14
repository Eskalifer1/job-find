import { type RefObject, useRef } from 'react';

/** What the hook hands back: the focus target and the action to call. */
interface UseFocusBeforeActionResult<TElement extends HTMLElement> {
  /** Goes on the element that should hold focus; it needs `tabIndex={-1}` to receive it. */
  targetRef: RefObject<TElement | null>;
  /** Moves focus to the target, then runs the action. Safe to pass as an event handler. */
  runAction: () => void;
  /** Moves focus to the target and does nothing else: for a link that unmounts its own list. */
  focusTarget: () => void;
}

/**
 * For an action whose own control unmounts as it runs (a retry button, a reset link): focus moves to a region
 * that survives, instead of dropping to the document body (WCAG 2.4.3).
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
