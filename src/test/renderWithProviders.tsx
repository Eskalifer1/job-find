import type { ReactElement } from 'react';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { type RenderResult, render } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';

/** What a test may set about the providers it renders under. */
interface RenderWithProvidersOptions {
  /** The URL the memory router starts at; any path renders `ui`. */
  url?: string;
  /** Pass one to read the cache after the render; the default is fresh per call. */
  queryClient?: QueryClient;
}

/** The usual render result, plus the cache and router the test rendered under. */
interface RenderWithProvidersResult extends RenderResult {
  queryClient: QueryClient;
  router: ReturnType<typeof createMemoryRouter>;
}

function createTestQueryClient(): QueryClient {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } });
}

/** Renders `ui` under a fresh `QueryClient` (retries off) and a memory router at `url`. */
function renderWithProviders(
  ui: ReactElement,
  { url = '/', queryClient = createTestQueryClient() }: RenderWithProvidersOptions = {},
): RenderWithProvidersResult {
  const router = createMemoryRouter([{ path: '*', element: ui }], { initialEntries: [url] });
  const result = render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );

  return { ...result, queryClient, router };
}

export { renderWithProviders };
