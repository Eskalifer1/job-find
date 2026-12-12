import { ENV } from '@/api/env';

const DEMO_API_PREFIX = '/api';
const TRAILING_SLASHES = /\/+$/;

/**
 * Builds the absolute URL of an API path. With a configured base URL the path goes under it; in
 * demo mode it goes under `/api` on the current origin, so MSW handlers never collide with SPA
 * routes. The result is always absolute, which Node's `fetch` in Vitest requires.
 * @param path starts with `/`, e.g. `/vacancies/7`
 * @param searchParams merged into the base URL's own query; a request param wins on a clash. The
 * base's hash is dropped.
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
