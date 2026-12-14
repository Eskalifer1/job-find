import { ApiError } from '../ApiError';
import { buildApiUrl } from '../buildApiUrl';

/** The HTTP methods the app sends. */
type RequestMethod = 'GET' | 'POST' | 'DELETE';

/** What differs per request; the rest is `sendRequest`'s. */
interface SendRequestOptions {
  /** Defaults to `GET`. */
  method?: RequestMethod;
  searchParams?: URLSearchParams;
  /** From the query function, so a superseded request is aborted. */
  signal?: AbortSignal;
}

/**
 * The step every request shares: the absolute URL, the abort signal, and a non-2xx answer thrown
 * as `ApiError`. A network failure is left as the native `TypeError`.
 * @returns the 2xx response, body unread
 */
async function sendRequest(path: string, options: SendRequestOptions = {}): Promise<Response> {
  const { method = 'GET', searchParams, signal } = options;
  const response = await fetch(buildApiUrl(path, searchParams), { method, signal: signal ?? null });

  if (!response.ok) {
    throw ApiError.fromStatus(response.status);
  }

  return response;
}

export type { RequestMethod, SendRequestOptions };
export { sendRequest };
