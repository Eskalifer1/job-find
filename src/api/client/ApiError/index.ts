import { HTTP_STATUS } from '../httpStatus';

const API_ERROR = {
  NOT_FOUND: 'not-found',
  CLIENT: 'client',
  SERVER: 'server',
} as const;

type ApiErrorKind = (typeof API_ERROR)[keyof typeof API_ERROR];

/** A network failure is not an `ApiError`; it stays the native `TypeError`. */
class ApiError extends Error {
  readonly status: number;
  readonly kind: ApiErrorKind;

  constructor(status: number, kind: ApiErrorKind) {
    super(`Request failed with status ${status}`);
    this.name = 'ApiError';
    this.status = status;
    this.kind = kind;
  }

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
