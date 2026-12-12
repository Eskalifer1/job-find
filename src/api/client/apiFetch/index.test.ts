import { HttpResponse, http } from 'msw/http';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { server } from '@/mocks/server';

import { API_ERROR, ApiError } from '../ApiError';
import { buildApiUrl } from '../buildApiUrl';
import { apiFetch } from '.';

const pingSchema = z.object({ ok: z.boolean() });
const pingUrl = buildApiUrl('/ping').href;

describe('apiFetch', () => {
  it('returns the body parsed by the schema', async () => {
    server.use(http.get(pingUrl, () => HttpResponse.json({ ok: true })));

    expect(await apiFetch('/ping', { schema: pingSchema })).toEqual({ ok: true });
  });

  it.each([
    [404, API_ERROR.NOT_FOUND],
    [400, API_ERROR.CLIENT],
    [500, API_ERROR.SERVER],
    [503, API_ERROR.SERVER],
  ])('throws an ApiError of kind for status %i', async (status, kind) => {
    server.use(http.get(pingUrl, () => new HttpResponse(null, { status })));

    const failure = await apiFetch('/ping', { schema: pingSchema }).catch(
      (error: unknown) => error,
    );

    expect(failure).toBeInstanceOf(ApiError);
    expect(failure).toMatchObject({ status, kind });
  });

  it('throws when the body fails the schema instead of passing it on', async () => {
    server.use(http.get(pingUrl, () => HttpResponse.json({ ok: 'yes' })));

    await expect(apiFetch('/ping', { schema: pingSchema })).rejects.toBeInstanceOf(z.ZodError);
  });

  it('leaves a network failure as the native TypeError', async () => {
    server.use(http.get(pingUrl, () => HttpResponse.error()));

    await expect(apiFetch('/ping', { schema: pingSchema })).rejects.toBeInstanceOf(TypeError);
  });

  it('sends the search params', async () => {
    let seen = '';
    server.use(
      http.get(pingUrl, ({ request }) => {
        seen = new URL(request.url).search;

        return HttpResponse.json({ ok: true });
      }),
    );

    await apiFetch('/ping', { schema: pingSchema, searchParams: new URLSearchParams({ a: '1' }) });

    expect(seen).toBe('?a=1');
  });

  it('passes the abort signal to fetch', async () => {
    server.use(
      http.get(pingUrl, async () => {
        await new Promise((resolve) => setTimeout(resolve, 1_000));

        return HttpResponse.json({ ok: true });
      }),
    );
    const controller = new AbortController();

    const request = apiFetch('/ping', { schema: pingSchema, signal: controller.signal });
    controller.abort();

    await expect(request).rejects.toMatchObject({ name: 'AbortError' });
  });
});
