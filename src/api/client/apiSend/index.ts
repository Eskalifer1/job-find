import { type RequestMethod, type SendRequestOptions, sendRequest } from '../sendRequest';

/** The methods `apiSend` serves: the mutations that answer without a body. */
type SendMethod = Exclude<RequestMethod, 'GET'>;

/** What `apiSend` takes: `sendRequest`'s options, with the method required and never `GET`. */
interface ApiSendOptions extends Omit<SendRequestOptions, 'method'> {
  /** There is no default; a read goes through `apiFetch`. */
  method: SendMethod;
}

/**
 * Sends a request whose answer has no body to parse (`204`), such as `POST` / `DELETE`.
 * Throws `ApiError` on a non-2xx answer and a `TimeoutError` after 10 s.
 */
async function apiSend(path: string, options: ApiSendOptions): Promise<void> {
  await sendRequest(path, options, async () => undefined);
}

export type { ApiSendOptions, SendMethod };
export { apiSend };
