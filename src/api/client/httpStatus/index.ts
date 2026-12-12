/** The HTTP statuses the app reads or the mock API answers with, written once. */
const HTTP_STATUS = {
  NO_CONTENT: 204,
  NOT_FOUND: 404,
  SERVER_ERROR: 500,
} as const;

export { HTTP_STATUS };
