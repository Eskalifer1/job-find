import type { ReactElement } from 'react';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { type RenderResult, render } from '@testing-library/react';
import { NuqsAdapter } from 'nuqs/adapters/react-router/v8';
import { createBrowserRouter, RouterProvider } from 'react-router';
import { afterEach } from 'vitest';

/** What a test may set about the providers it renders under. */
interface RenderWithProvidersOptions {
  /** The URL the browser starts at; any path renders `ui`. */
  url?: string;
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
  for (const router of routersToDispose.splice(0)) {
    router.dispose();
  }
});

function createTestQueryClient(): QueryClient {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } });
}

/**
 * Renders `ui` under a fresh `QueryClient` (retries off), the nuqs adapter and a browser router at
 * `url`. The router runs on jsdom's real history, because the nuqs adapter writes to it: assert
 * what nuqs or a `<Link>` did on `window.location` and `window.history.length`.
 */
function renderWithProviders(
  ui: ReactElement,
  { url = '/', queryClient = createTestQueryClient() }: RenderWithProvidersOptions = {},
): RenderWithProvidersResult {
  window.history.replaceState(null, '', url);
  const router = createBrowserRouter([{ path: '*', element: <NuqsAdapter>{ui}</NuqsAdapter> }]);

  routersToDispose.push(router);
  const result = render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );

  return { ...result, queryClient, router };
}

export { renderWithProviders };
