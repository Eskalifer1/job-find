import { type RefObject, useEffect, useRef } from 'react';

import { NavigationType, useLocation, useNavigationType } from 'react-router';

import { isFromListState } from '@/features/vacancies/lib/fromListState';
import { ROUTES } from '@/shared/constants/routes';

/** Moves focus on page changes, preferring the back link or the originating card when available. */
function useRouteFocus(): RefObject<HTMLDivElement | null> {
  const location = useLocation();
  const isHistoryNavigation = useNavigationType() === NavigationType.Pop;
  const previousLocation = useRef<ReturnType<typeof useLocation>>(null);
  const routeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const { pathname } = location;
    const previous = previousLocation.current;
    previousLocation.current = location;
    const route = routeRef.current;

    if (!route || previous?.pathname === pathname || (!previous && isHistoryNavigation)) {
      return;
    }

    let targetPath: string | undefined;
    if (isFromListState(location.state)) {
      targetPath = ROUTES.LIST;
    } else if (
      pathname === ROUTES.LIST &&
      isHistoryNavigation &&
      isFromListState(previous?.state)
    ) {
      targetPath = previous?.pathname;
    }
    const link = targetPath
      ? Array.from(route.querySelectorAll<HTMLAnchorElement>('a[href]')).find(
          (anchor) => anchor.pathname === targetPath,
        )
      : undefined;

    // Scroll restoration owns the scroll position on navigation.
    (link ?? route).focus({ preventScroll: true });
  }, [location, isHistoryNavigation]);

  return routeRef;
}

export { useRouteFocus };
