import { type FocusEventHandler, useLayoutEffect, useRef } from 'react';

/** Focus handlers to place on the surface that owns controls which may be removed. */
interface RemovalFocusHandlers {
  onFocus: FocusEventHandler<HTMLElement>;
  onBlur: FocusEventHandler<HTMLElement>;
}

/** Returns focus to the surviving target if an update removed the focused control. */
function useFocusAfterRemoval(focusTarget: () => void): RemovalFocusHandlers {
  const lastFocused = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const control = lastFocused.current;

    if (control && !control.isConnected) {
      lastFocused.current = null;
      if (control.ownerDocument.activeElement === control.ownerDocument.body) {
        focusTarget();
      }
    }
  });

  return {
    onFocus: ({ target }) => {
      lastFocused.current = target;
    },
    onBlur: () => {
      // React's blur handler is not dispatched during its DOM removal commit.
      lastFocused.current = null;
    },
  };
}

export { useFocusAfterRemoval };
