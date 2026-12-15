import { ENV } from '@/api/env';

const DEMO_API_PREFIX = '/api';
const TRAILING_SLASHES = /\/+$/;

/**
 * Demo mode serves under `/api` on the current origin, so MSW never collides with SPA routes.
 * The result is always absolute, which Node's `fetch` in Vitest requires.
 */
function buildApiUrl(path: string, searchParams?: URLSearchParams): URL {
  const url = ENV.isDemoMode
    ? new URL(DEMO_API_PREFIX, window.location.origin)
    : new URL(ENV.apiBaseUrl);

  url.pathname = `${url.pathname.replace(TRAILING_SLASHES, '')}${path}`;
  url.hash = '';
  for (const [name, value] of searchParams ?? []) {
    url.searchParams.set(name, value);
  }

  return url;
}

export { buildApiUrl };
