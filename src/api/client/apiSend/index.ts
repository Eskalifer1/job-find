import { type SendRequestOptions, sendRequest } from '../sendRequest';

/**
 * Sends a request whose answer has no body to parse (`204`), such as `POST` / `DELETE`.
 * Throws `ApiError` on a non-2xx answer.
 */
async function apiSend(path: string, options: SendRequestOptions): Promise<void> {
  await sendRequest(path, options);
}

export { apiSend };
