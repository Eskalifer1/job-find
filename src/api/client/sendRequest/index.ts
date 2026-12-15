import { ApiError } from '../ApiError';
import { buildApiUrl } from '../buildApiUrl';

/** The HTTP methods the app sends. */
type RequestMethod = 'GET' | 'POST' | 'DELETE';

/** How long a request may take, from sending it to the end of its body, before it is aborted. */
const REQUEST_TIMEOUT_MS = 10_000;

/** What differs per request; the rest is `sendRequest`'s. */
interface SendRequestOptions {
  /** Defaults to `GET`. */
  method?: RequestMethod;
  searchParams?: URLSearchParams;
  /** From the query function, so a superseded request is aborted. */
  signal?: AbortSignal;
}

/**
 * The step every request shares: the absolute URL, the abort signal, a 10 s limit and a non-2xx
 * answer thrown as `ApiError`. A network failure is left as the native `TypeError`; a request
 * that outlasts the limit rejects with a `DOMException` named `TimeoutError`, which is not an
 * `ApiError`, so the caller cannot tell whether the server applied it.
 * The limit covers `read`, so a body that stalls after its headers is aborted too.
 * @param read turns the 2xx response into the result; the timer runs until it settles
 */
async function sendRequest<TResult>(
  path: string,
  options: SendRequestOptions,
  read: (response: Response) => Promise<TResult>,
): Promise<TResult> {
  const { method = 'GET', searchParams, signal } = options;
  // One controller for fetch: neither `AbortSignal.timeout` (fake timers in tests do not reach it)
  // nor `AbortSignal.any` (missing in Safari before 17.4 and Chrome before 116).
  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort(new DOMException('The request timed out.', 'TimeoutError'));
  }, REQUEST_TIMEOUT_MS);
  const forwardAbort = (): void => controller.abort(signal?.reason);

  if (signal?.aborted) {
    forwardAbort();
  } else {
    signal?.addEventListener('abort', forwardAbort, { once: true });
  }

  try {
    const response = await fetch(buildApiUrl(path, searchParams), {
      method,
      signal: controller.signal,
    });

    if (!response.ok) {
      throw ApiError.fromStatus(response.status);
    }

    return await read(response);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', forwardAbort);
  }
}

export type { RequestMethod, SendRequestOptions };
export { REQUEST_TIMEOUT_MS, sendRequest };
