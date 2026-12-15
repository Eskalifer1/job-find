import { HttpResponse, http } from 'msw/http';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { server } from '@/mocks/server';

import { API_ERROR, ApiError } from '../ApiError';
import { buildApiUrl } from '../buildApiUrl';
import { REQUEST_TIMEOUT_MS } from '../sendRequest';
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

describe('apiFetch timeout', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('aborts a request that has not answered after 10 s, with a TimeoutError', async () => {
    vi.useFakeTimers();
    server.use(http.get(pingUrl, () => new Promise<never>(() => {})));

    const outcome = apiFetch('/ping', { schema: pingSchema }).catch((error: unknown) => error);
    await vi.advanceTimersByTimeAsync(REQUEST_TIMEOUT_MS - 1);
    await vi.advanceTimersByTimeAsync(1);

    expect(await outcome).toMatchObject({ name: 'TimeoutError' });
  });

  it('aborts a body that stalls after the headers arrived', async () => {
    vi.useFakeTimers();
    const encoder = new TextEncoder();
    server.use(
      http.get(pingUrl, () => {
        const body = new ReadableStream<Uint8Array>({
          start(controller) {
            controller.enqueue(encoder.encode('{"ok":'));
          },
        });

        // A length past what was sent: the body is still on its way when the limit passes.
        return new HttpResponse(body, {
          headers: { 'Content-Type': 'application/json', 'Content-Length': '100' },
        });
      }),
    );

    const outcome = apiFetch('/ping', { schema: pingSchema }).catch((error: unknown) => error);
    await vi.advanceTimersByTimeAsync(REQUEST_TIMEOUT_MS);

    expect(await outcome).toMatchObject({ name: 'TimeoutError' });
  });

  it.each([
    ['the body has been read', () => HttpResponse.json({ ok: true })],
    ['the answer was not 2xx', () => new HttpResponse(null, { status: 503 })],
  ])('leaves no timer behind once %s', async (_label, respond) => {
    vi.useFakeTimers();
    server.use(http.get(pingUrl, respond));
    async function timersLeftBy(request: () => Promise<unknown>): Promise<number> {
      const before = vi.getTimerCount();
      await request().catch(() => undefined);

      return vi.getTimerCount() - before;
    }

    // The mock server leaves timers of its own after a request; the client may add none.
    const leftByMockServer = await timersLeftBy(() =>
      fetch(pingUrl).then((response) => response.text()),
    );

    expect(await timersLeftBy(() => apiFetch('/ping', { schema: pingSchema }))).toBe(
      leftByMockServer,
    );
  });

  it('rejects at once, with the caller’s reason, for a signal that is already aborted', async () => {
    vi.useFakeTimers();
    const reason = new Error('superseded');
    const controller = new AbortController();
    controller.abort(reason);

    await expect(apiFetch('/ping', { schema: pingSchema, signal: controller.signal })).rejects.toBe(
      reason,
    );
  });

  it('passes the caller’s reason on when it aborts mid-flight', async () => {
    vi.useFakeTimers();
    server.use(http.get(pingUrl, () => new Promise<never>(() => {})));
    const reason = new Error('superseded');
    const controller = new AbortController();

    const outcome = apiFetch('/ping', { schema: pingSchema, signal: controller.signal }).catch(
      (error: unknown) => error,
    );
    await vi.advanceTimersByTimeAsync(0);
    controller.abort(reason);

    expect(await outcome).toBe(reason);
  });

  it.each([
    ['the body has been read', () => HttpResponse.json({ ok: true })],
    ['the answer was not 2xx', () => new HttpResponse(null, { status: 503 })],
  ])('leaves no listener on the caller’s signal once %s', async (_label, respond) => {
    server.use(http.get(pingUrl, respond));
    const controller = new AbortController();
    const added = vi.spyOn(controller.signal, 'addEventListener');
    const removed = vi.spyOn(controller.signal, 'removeEventListener');

    await apiFetch('/ping', { schema: pingSchema, signal: controller.signal }).catch(
      () => undefined,
    );

    expect(added).toHaveBeenCalledOnce();
    expect(removed).toHaveBeenCalledWith('abort', added.mock.calls[0]?.[1]);
  });

  it('keeps an abort from the caller an AbortError, not a timeout', async () => {
    vi.useFakeTimers();
    server.use(http.get(pingUrl, () => new Promise<never>(() => {})));
    const controller = new AbortController();

    const outcome = apiFetch('/ping', { schema: pingSchema, signal: controller.signal }).catch(
      (error: unknown) => error,
    );
    await vi.advanceTimersByTimeAsync(0);
    controller.abort();

    expect(await outcome).toMatchObject({ name: 'AbortError' });
  });
});
