import { HttpResponse, http } from 'msw/http';

import { buildApiUrl } from '@/api/client/buildApiUrl';
import { HTTP_STATUS } from '@/api/client/httpStatus';
import { mockFavorites } from '@/mocks/mockFavorites';

import { readNonNegativeInt } from '../readNonNegativeInt';

const FAVORITE_URL = buildApiUrl('/favorites/:id').href;

/** The part of an MSW resolver's argument the favorite handlers read: the `:id` path parameter. */
interface FavoriteResolverArgs {
  params: Record<string, string | readonly string[] | undefined>;
}

// One handler per verb: `204` for a digits id, `404` otherwise, and `change` does the work.
function respondToFavorite(change: (id: number) => void) {
  return ({ params }: FavoriteResolverArgs) => {
    const id = readNonNegativeInt(params['id']);

    if (id == null) {
      return new HttpResponse(null, { status: HTTP_STATUS.NOT_FOUND });
    }
    change(id);

    return new HttpResponse(null, { status: HTTP_STATUS.NO_CONTENT });
  };
}

/** `POST` and `DELETE /favorites/:id`: idempotent, `204`, and `404` for an id that is not digits. */
const favoriteHandlers = [
  http.post(FAVORITE_URL, respondToFavorite(mockFavorites.add)),
  http.delete(FAVORITE_URL, respondToFavorite(mockFavorites.remove)),
];

export { favoriteHandlers };
