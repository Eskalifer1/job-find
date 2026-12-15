import { type RequestMethod, type SendRequestOptions, sendRequest } from '../sendRequest';

type SendMethod = Exclude<RequestMethod, 'GET'>;

interface ApiSendOptions extends Omit<SendRequestOptions, 'method'> {
  method: SendMethod;
}

/**
 * For answers without a body (`204`).
 * Throws `ApiError` on a non-2xx answer and `TimeoutError` after 10 s.
 */
async function apiSend(path: string, options: ApiSendOptions): Promise<void> {
  await sendRequest(path, options, async () => undefined);
}

export type { ApiSendOptions, SendMethod };
export { apiSend };
