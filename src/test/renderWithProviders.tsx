import type { ReactElement } from 'react';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { type RenderResult, render } from '@testing-library/react';
import { NuqsAdapter } from 'nuqs/adapters/react-router/v8';
import { createBrowserRouter, RouterProvider } from 'react-router';
import { Toaster, toast } from 'sonner';
import { afterEach } from 'vitest';

/** What a test may set about the providers it renders under. */
interface RenderWithProvidersOptions {
  /** The URL the browser starts at; any path renders `ui`. */
  url?: string;
  /**
   * The route pattern `ui` renders at, such as `/vacancies/:id`, so `useParams` works. Any other
   * path renders nothing. The default `*` renders `ui` at every path.
   */
  routePath?: string;
  /** Pass one to read the cache after the render; the default is fresh per call. */
  queryClient?: QueryClient;
}

/** The usual render result, plus the cache and router the test rendered under. */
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
 * Renders `ui` under a fresh `QueryClient` (retries off), the nuqs adapter and a browser router at
 * `url`, with `ui` mounted at `routePath`. The router runs on jsdom's real history, because the
 * nuqs adapter writes to it: assert what nuqs or a `<Link>` did on `window.location` and
 * `window.history.length`.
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
    // A navigation away from `routePath` (a Back to the list) must not land on the router's error page.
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
