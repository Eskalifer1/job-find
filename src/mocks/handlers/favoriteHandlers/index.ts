import { HttpResponse, http } from 'msw/http';

import { buildApiUrl } from '@/api/client/buildApiUrl';
import { HTTP_STATUS } from '@/api/client/httpStatus';
import { mockFavorites } from '@/mocks/mockFavorites';

import { readNonNegativeInt } from '../readNonNegativeInt';

const FAVORITE_URL = buildApiUrl('/favorites/:id').href;

interface FavoriteResolverArgs {
  params: Record<string, string | readonly string[] | undefined>;
}

function respondToFavorite(change: (id: number) => void) {
  return ({ params }: FavoriteResolverArgs) => {
    const id = readNonNegativeInt(params.id);

    if (id == null) {
      return new HttpResponse(null, { status: HTTP_STATUS.NOT_FOUND });
    }
    change(id);

    return new HttpResponse(null, { status: HTTP_STATUS.NO_CONTENT });
  };
}

/** Idempotent; `204`, or `404` for an id that is not digits. */
const favoriteHandlers = [
  http.post(FAVORITE_URL, respondToFavorite(mockFavorites.add)),
  http.delete(FAVORITE_URL, respondToFavorite(mockFavorites.remove)),
];

export { favoriteHandlers };
