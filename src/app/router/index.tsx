import { createBrowserRouter, type RouteObject } from 'react-router';

import { AppShell } from '@/app/AppShell';
import { loadVacancyDetailsPage } from '@/app/loadVacancyDetailsPage';
import { RootError } from '@/app/RootError';
import { RouteFallback } from '@/app/RouteFallback';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { VacancyListPage } from '@/pages/VacancyListPage';
import { ROUTES } from '@/shared/constants/routes';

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
