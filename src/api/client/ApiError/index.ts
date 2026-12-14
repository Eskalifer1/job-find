import { HTTP_STATUS } from '../httpStatus';

/** What kind of failure an answer was, so a caller can pick a state without reading status codes. */
const API_ERROR = {
  NOT_FOUND: 'not-found',
  CLIENT: 'client',
  SERVER: 'server',
} as const;

/** One of the `API_ERROR` values. */
type ApiErrorKind = (typeof API_ERROR)[keyof typeof API_ERROR];

/** A non-2xx answer. A network failure is not an `ApiError`; it stays the native `TypeError`. */
class ApiError extends Error {
  /** The HTTP status of the answer. */
  readonly status: number;
  /** The failure's kind, so a caller picks a state without comparing status codes. */
  readonly kind: ApiErrorKind;

  constructor(status: number, kind: ApiErrorKind) {
    super(`Request failed with status ${status}`);
    this.name = 'ApiError';
    this.status = status;
    this.kind = kind;
  }

  /** Builds the error for a response status: 404 is `NOT_FOUND`, other 4xx `CLIENT`, the rest `SERVER`. */
  static fromStatus(status: number): ApiError {
    if (status === HTTP_STATUS.NOT_FOUND) {
      return new ApiError(status, API_ERROR.NOT_FOUND);
    }

    return new ApiError(
      status,
      status < HTTP_STATUS.SERVER_ERROR ? API_ERROR.CLIENT : API_ERROR.SERVER,
    );
  }
}

export type { ApiErrorKind };
export { API_ERROR, ApiError };
