import type { z } from 'zod';

import { type SendRequestOptions, sendRequest } from '../sendRequest';

/** What `apiFetch` takes: the schema its answer is parsed by, and the request options. */
interface ApiFetchOptions<TSchema extends z.ZodType> extends Omit<SendRequestOptions, 'method'> {
  /** Parses the JSON body; a mismatch throws a `ZodError` rather than returning a guess. */
  schema: TSchema;
}

/**
 * GETs `path` and parses the JSON body with `schema`. Throws `ApiError` on a non-2xx answer,
 * `ZodError` when the body does not match the schema and a `TimeoutError` after 10 s.
 */
async function apiFetch<TSchema extends z.ZodType>(
  path: string,
  { schema, ...options }: ApiFetchOptions<TSchema>,
): Promise<z.output<TSchema>> {
  return sendRequest(path, options, async (response) => schema.parse(await response.json()));
}

export { apiFetch };
