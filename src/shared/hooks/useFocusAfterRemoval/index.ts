import { type FocusEventHandler, useLayoutEffect, useRef } from 'react';

interface RemovalFocusHandlers {
  onFocus: FocusEventHandler<HTMLElement>;
  onBlur: FocusEventHandler<HTMLElement>;
}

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
