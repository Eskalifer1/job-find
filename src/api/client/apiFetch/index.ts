import type { z } from 'zod';

import { type SendRequestOptions, sendRequest } from '../sendRequest';

interface ApiFetchOptions<TSchema extends z.ZodType> extends Omit<SendRequestOptions, 'method'> {
  schema: TSchema;
}

/** Throws `ApiError` on non-2xx, `ZodError` on a body mismatch, `TimeoutError` after 10 s. */
async function apiFetch<TSchema extends z.ZodType>(
  path: string,
  { schema, ...options }: ApiFetchOptions<TSchema>,
): Promise<z.output<TSchema>> {
  return sendRequest(path, options, async (response) => schema.parse(await response.json()));
}

export { apiFetch };
