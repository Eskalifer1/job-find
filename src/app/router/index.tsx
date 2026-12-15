import { noop } from '@tanstack/react-query';
import { createBrowserRouter, type LoaderFunctionArgs, type RouteObject } from 'react-router';

import { ENV } from '@/api/env';
import { AppShell } from '@/app/AppShell';
import { loadVacancyDetailsPage } from '@/app/loadVacancyDetailsPage';
import { queryClient } from '@/app/queryClient';
import { RootError } from '@/app/RootError';
import { RouteFallback } from '@/app/RouteFallback';
import { parseVacancyId } from '@/features/vacancies/lib/parseVacancyId';
import { vacancyDetailQuery } from '@/features/vacancies/lib/vacancyDetailQuery';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { VacancyListPage } from '@/pages/VacancyListPage';
import { ROUTES } from '@/shared/constants/routes';

// Starts the request while the chunk loads; the page joins it. Not awaited, and a failure is
// swallowed here so the page shows its own error.
function startVacancyRequest({ params }: LoaderFunctionArgs): null {
  const id = parseVacancyId(params.id);

  // In demo mode this runs at import, before the mock worker is up, and the request would miss it.
  if (id && !ENV.isDemoMode) {
    void queryClient.query(vacancyDetailQuery(queryClient, id)).catch(noop);
  }

  return null;
}

const routes: RouteObject[] = [
  {
    Component: AppShell,
    ErrorBoundary: RootError,
    children: [
      { path: ROUTES.LIST, Component: VacancyListPage },
      {
        path: ROUTES.VACANCY,
        // Drawn in the shell's outlet while the chunk loads on a direct visit.
        HydrateFallback: RouteFallback,
        // Static, so the router runs it in parallel with the chunk below.
        loader: startVacancyRequest,
        // Its own chunk, fetched on the first visit to a vacancy.
        lazy: {
          Component: async () => (await loadVacancyDetailsPage()).VacancyDetailsPage,
        },
      },
      { path: '*', Component: NotFoundPage },
    ],
  },
];

/**
 * The app's browser-history router: the list at `/`, the vacancy details at `/vacancies/:id` (a
 * lazy chunk) and a not-found page for every other path, all in the shell; an error thrown while rendering shows `RootError` in the shell's place. It
 * listens to the browser's history, so it is made once, here, not per render.
 */
const appRouter = createBrowserRouter(routes);

export { appRouter };
