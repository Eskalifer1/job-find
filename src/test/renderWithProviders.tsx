import type { ReactElement } from 'react';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { type RenderResult, render } from '@testing-library/react';
import { NuqsAdapter } from 'nuqs/adapters/react-router/v8';
import { createBrowserRouter, RouterProvider } from 'react-router';
import { Toaster, toast } from 'sonner';
import { afterEach } from 'vitest';

interface RenderWithProvidersOptions {
  url?: string;
  /** Any other path renders nothing; the default `*` renders `ui` at every path. */
  routePath?: string;
  queryClient?: QueryClient;
}

interface RenderWithProvidersResult extends RenderResult {
  queryClient: QueryClient;
  router: ReturnType<typeof createBrowserRouter>;
}

const routersToDispose: Array<ReturnType<typeof createBrowserRouter>> = [];

afterEach(() => {
  // The toast list is module state, so a toast would outlive its test.
  toast.dismiss();
  for (const router of routersToDispose.splice(0)) {
    router.dispose();
  }
});

function createTestQueryClient(): QueryClient {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } });
}

/**
 * The router runs on jsdom's real history, because the nuqs adapter writes to it: assert on
 * `window.location` and `window.history.length`.
 */
function renderWithProviders(
  ui: ReactElement,
  {
    url = '/',
    routePath = '*',
    queryClient = createTestQueryClient(),
  }: RenderWithProvidersOptions = {},
): RenderWithProvidersResult {
  window.history.replaceState(null, '', url);
  const router = createBrowserRouter([
    { path: routePath, element: <NuqsAdapter>{ui}</NuqsAdapter> },
    // A navigation away from `routePath` (a Back to the list) must not hit the router's error page.
    { path: '*', element: null },
  ]);

  routersToDispose.push(router);
  const result = render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster />
    </QueryClientProvider>,
  );

  return { ...result, queryClient, router };
}

export { renderWithProviders };
