import { ApiError } from '../ApiError';
import { buildApiUrl } from '../buildApiUrl';

type RequestMethod = 'GET' | 'POST' | 'DELETE';

/** Counted until the body is read, so a body that stalls after its headers is aborted too. */
const REQUEST_TIMEOUT_MS = 10_000;

interface SendRequestOptions {
  method?: RequestMethod;
  searchParams?: URLSearchParams;
  signal?: AbortSignal;
}

/**
 * A timeout rejects with a `TimeoutError` `DOMException`, not an `ApiError`, so the caller cannot
 * tell whether the server applied the request. A network failure stays the native `TypeError`.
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
