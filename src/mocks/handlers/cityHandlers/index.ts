import { HttpResponse, http } from 'msw/http';

import { buildApiUrl } from '@/api/client/buildApiUrl';
import { CITY_FIXTURES } from '@/mocks/fixtures/cities';

/** `GET /cities`. */
const cityHandlers = [
  http.get(buildApiUrl('/cities').href, () => HttpResponse.json(CITY_FIXTURES)),
];

export { cityHandlers };
