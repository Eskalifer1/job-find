import { HttpResponse, http } from 'msw/http';
import { describe, expect, it } from 'vitest';

import { server } from '@/mocks/server';

import { API_ERROR } from '../ApiError';
import { buildApiUrl } from '../buildApiUrl';
import { apiSend } from '.';

const pingUrl = buildApiUrl('/ping').href;

describe('apiSend', () => {
  it('sends the method and resolves without reading a body', async () => {
    let method = '';
    server.use(
      http.delete(pingUrl, ({ request }) => {
        method = request.method;

        return new HttpResponse(null, { status: 204 });
      }),
    );

    await expect(apiSend('/ping', { method: 'DELETE' })).resolves.toBeUndefined();
    expect(method).toBe('DELETE');
  });

  it('throws an ApiError on a non-2xx answer', async () => {
    server.use(http.post(pingUrl, () => new HttpResponse(null, { status: 500 })));

    await expect(apiSend('/ping', { method: 'POST' })).rejects.toMatchObject({
      status: 500,
      kind: API_ERROR.SERVER,
    });
  });
});
