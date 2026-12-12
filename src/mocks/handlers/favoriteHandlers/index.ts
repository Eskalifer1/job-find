import { HttpResponse, http } from 'msw/http';

import { buildApiUrl } from '@/api/client/buildApiUrl';
import { HTTP_STATUS } from '@/api/client/httpStatus';
import { mockFavorites } from '@/mocks/mockFavorites';

import { readNonNegativeInt } from '../readNonNegativeInt';

/** `POST` and `DELETE /favorites/:id`: idempotent, `204`, and `404` for an id that is not digits. */
const favoriteHandlers = [
  http.post(buildApiUrl('/favorites/:id').href, ({ params }) => {
    const id = readNonNegativeInt(params['id']);

    if (id === null) {
      return new HttpResponse(null, { status: HTTP_STATUS.NOT_FOUND });
    }
    mockFavorites.add(id);

    return new HttpResponse(null, { status: HTTP_STATUS.NO_CONTENT });
  }),
  http.delete(buildApiUrl('/favorites/:id').href, ({ params }) => {
    const id = readNonNegativeInt(params['id']);

    if (id === null) {
      return new HttpResponse(null, { status: HTTP_STATUS.NOT_FOUND });
    }
    mockFavorites.remove(id);

    return new HttpResponse(null, { status: HTTP_STATUS.NO_CONTENT });
  }),
];

export { favoriteHandlers };
