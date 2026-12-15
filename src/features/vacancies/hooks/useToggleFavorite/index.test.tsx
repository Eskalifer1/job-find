import { noop, onlineManager, QueryClient, QueryObserver, useQuery } from '@tanstack/react-query';
import { act, waitFor } from '@testing-library/react';
import type { JsonBodyType } from 'msw';
import { HttpResponse, http } from 'msw/http';
import { toast } from 'sonner';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { buildApiUrl } from '@/api/client/buildApiUrl';
import { HTTP_STATUS } from '@/api/client/httpStatus';
import { REQUEST_TIMEOUT_MS } from '@/api/client/sendRequest';
import { vacancyKeys } from '@/api/vacancies/vacancyKeys';
import { vacancyQueries } from '@/api/vacancies/vacancyQueries';
import { mockFavorites } from '@/mocks/mockFavorites';
import { server } from '@/mocks/server';
import { COPY } from '@/shared/copy';
import { renderWithProviders } from '@/test/renderWithProviders';
import { vacancyFixture } from '@/test/vacancyFixture';
import { waitForRealTick } from '@/test/waitForRealTick';

import { useToggleFavorite } from '.';

const FAVORITE_URL = buildApiUrl('/favorites/:id').href;
const VACANCY = vacancyFixture(1);
const OTHER_VACANCY = { ...vacancyFixture(2), isFavorite: false };

/** Where a caller reads the cached value from: the detail entry, the first list page, or nowhere. */
type CacheSource = 'detail' | 'list' | 'none';

/** What the hook handed the caller on its latest render. */
interface Probe {
  /** Every value the caller rendered, in order. */
  shown: boolean[];
  toggle: () => void;
}

function Caller({
  id = VACANCY.id,
  source = 'detail',
  probe,
}: {
  id?: number;
  source?: CacheSource;
  probe: Probe;
}) {
  const detail = useQuery({ ...vacancyQueries.detail(id), enabled: source === 'detail' });
  const list = useQuery({ ...vacancyQueries.list({}), enabled: source === 'list' });
  const cached =
    source === 'detail'
      ? detail.data?.isFavorite
      : list.data?.items.find((item) => item.id === id)?.isFavorite;
  const { isFavorite, toggle } = useToggleFavorite(id, cached ?? false);

  probe.shown.push(isFavorite);
  probe.toggle = toggle;

  return null;
}

function createProbe(): Probe {
  return { shown: [], toggle: noop };
}

/** A render sequence without its consecutive repeats: `[false, false, true]` is `[false, true]`. */
function changes(shown: boolean[]): boolean[] {
  return shown.filter((value, index) => value !== shown[index - 1]);
}

function seededClient(): QueryClient {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  });

  queryClient.setQueryData(vacancyKeys.detail(VACANCY.id), VACANCY);

  return queryClient;
}

function createGate() {
  let release: () => void = noop;
  const promise = new Promise<void>((resolve) => {
    release = resolve;
  });

  return { promise, release };
}

/** How a held favorite request ends: the server's `204`, a `500`, or a dropped connection. */
type Outcome = 'ok' | 'error' | 'network';

/**
 * Holds every favorite request until the test answers it by its position in `requests`. A
 * request answered `ok` changes the mock favorites as the real handlers do.
 */
function holdWrites() {
  const requests: string[] = [];
  const outcomes: Array<{ promise: Promise<Outcome>; settle: (outcome: Outcome) => void }> = [];
  const outcomeAt = (index: number) => {
    let settle: (outcome: Outcome) => void = noop;
    const promise = new Promise<Outcome>((resolve) => {
      settle = resolve;
    });
    const outcome = outcomes[index] ?? { promise, settle };

    outcomes[index] = outcome;

    return outcome;
  };

  server.use(
    http.all(FAVORITE_URL, async ({ request, params }) => {
      const id = Number(params.id);
      const index = requests.push(`${request.method} ${id}`) - 1;
      const outcome = await outcomeAt(index).promise;

      if (outcome === 'network') {
        return HttpResponse.error();
      }
      if (outcome === 'error') {
        return new HttpResponse(null, { status: HTTP_STATUS.SERVER_ERROR });
      }
      if (request.method === 'POST') {
        mockFavorites.add(id);
      } else {
        mockFavorites.remove(id);
      }

      return new HttpResponse(null, { status: HTTP_STATUS.NO_CONTENT });
    }),
  );

  return {
    requests,
    answer: (index: number, outcome: Outcome) => outcomeAt(index).settle(outcome),
    /** Answers the request with this label, such as `POST 2`, whichever arrived first. */
    answerRequest: (label: string, outcome: Outcome) => {
      const index = requests.indexOf(label);

      expect(index).toBeGreaterThanOrEqual(0);
      outcomeAt(index).settle(outcome);
    },
    /** Waits until `count` requests have arrived. */
    arrived: (count: number) => waitFor(() => expect(requests).toHaveLength(count)),
  };
}

/** One click, then waits for the caller to render the value it should flip to. */
async function click(probe: Probe, shows: boolean) {
  act(() => probe.toggle());
  await waitFor(() => expect(probe.shown.at(-1)).toBe(shows));
}

function mount(queryClient: QueryClient, props: { id?: number; source?: CacheSource } = {}) {
  const probe = createProbe();

  renderWithProviders(<Caller {...props} probe={probe} />, { queryClient });

  return probe;
}

describe('useToggleFavorite', () => {
  afterEach(() => {
    onlineManager.setOnline(true);
  });

  it('still writes the cache when the component unmounted while the request was in flight', async () => {
    const queryClient = seededClient();
    const writes = holdWrites();
    const probe = createProbe();
    const { unmount } = renderWithProviders(<Caller probe={probe} source="none" />, {
      queryClient,
    });

    act(() => probe.toggle());
    await writes.arrived(1);
    unmount();
    writes.answer(0, 'ok');

    await waitFor(() =>
      expect(queryClient.getQueryData(vacancyKeys.detail(VACANCY.id))).toMatchObject({
        isFavorite: true,
      }),
    );
  });

  describe('a click', () => {
    it('shows at once, while the cache keeps the confirmed value until the 204', async () => {
      const queryClient = seededClient();
      const writes = holdWrites();
      const probe = mount(queryClient);

      act(() => probe.toggle());
      await writes.arrived(1);

      expect(changes(probe.shown)).toEqual([false, true]);
      expect(queryClient.getQueryData(vacancyKeys.detail(VACANCY.id))).toMatchObject({
        isFavorite: false,
      });

      writes.answer(0, 'ok');
      await waitFor(() => expect(queryClient.isMutating()).toBe(0));

      expect(changes(probe.shown)).toEqual([false, true]);
      expect(queryClient.getQueryData(vacancyKeys.detail(VACANCY.id))).toMatchObject({
        isFavorite: true,
      });
    });

    it('counts two activations before a re-render as two toggles, sent one after another', async () => {
      const queryClient = seededClient();
      const writes = holdWrites();
      const probe = mount(queryClient);

      act(() => {
        probe.toggle();
        probe.toggle();
      });
      await writes.arrived(1);

      expect(writes.requests).toEqual([`POST ${VACANCY.id}`]);
      expect(changes(probe.shown)).toEqual([false]);

      writes.answer(0, 'ok');
      await writes.arrived(2);

      expect(writes.requests).toEqual([`POST ${VACANCY.id}`, `DELETE ${VACANCY.id}`]);

      writes.answer(1, 'ok');
      await waitFor(() => expect(queryClient.isMutating()).toBe(0));

      expect(changes(probe.shown)).toEqual([false]);
      expect(mockFavorites.has(VACANCY.id)).toBe(false);
    });

    it('flips against what its render showed, when called after the write settled and before the next render', async () => {
      const queryClient = seededClient();
      const writes = holdWrites();
      const probe = mount(queryClient);

      await click(probe, true);
      const shownSaved = probe.toggle;
      // Listeners run in subscription order, so this one runs before the hook's re-render.
      const unsubscribe = queryClient.getMutationCache().subscribe((event) => {
        if (event.type === 'updated' && event.action.type === 'success') {
          shownSaved();
        }
      });
      try {
        await writes.arrived(1);
        writes.answer(0, 'ok');
        await writes.arrived(2);

        expect(writes.requests).toEqual([`POST ${VACANCY.id}`, `DELETE ${VACANCY.id}`]);
      } finally {
        unsubscribe();
      }
      writes.answer(1, 'ok');
      await waitFor(() => expect(queryClient.isMutating()).toBe(0));
    });

    it.each([
      [3, ['POST', 'DELETE', 'POST'], true],
      [4, ['POST', 'DELETE', 'POST', 'DELETE'], false],
    ])(
      'sends the writes in click order and the last of %s clicks wins',
      async (clicks, verbs, isSaved) => {
        const queryClient = seededClient();
        const writes = holdWrites();
        const probe = mount(queryClient);

        for (let click = 0; click < clicks; click += 1) {
          act(() => probe.toggle());
        }
        for (const [index] of verbs.entries()) {
          await writes.arrived(index + 1);
          // Only one request is in flight at a time.
          expect(writes.requests).toHaveLength(index + 1);
          writes.answer(index, 'ok');
        }
        await waitFor(() => expect(queryClient.isMutating()).toBe(0));

        expect(writes.requests).toEqual(verbs.map((verb) => `${verb} ${VACANCY.id}`));
        expect(mockFavorites.has(VACANCY.id)).toBe(isSaved);
        expect(probe.shown.at(-1)).toBe(isSaved);
        await waitFor(() =>
          expect(queryClient.getQueryData(vacancyKeys.detail(VACANCY.id))).toMatchObject({
            isFavorite: isSaved,
          }),
        );
      },
    );
  });

  describe('a failure', () => {
    it('returns the shown value to the confirmed one, with one toast', async () => {
      const toastError = vi.spyOn(toast, 'error');
      const queryClient = seededClient();
      const writes = holdWrites();
      const probe = mount(queryClient);

      act(() => probe.toggle());
      await writes.arrived(1);
      writes.answer(0, 'error');
      await waitFor(() => expect(queryClient.isMutating()).toBe(0));

      expect(changes(probe.shown)).toEqual([false, true, false]);
      expect(toastError).toHaveBeenCalledTimes(1);
      expect(toastError).toHaveBeenCalledWith(COPY.favorites.saveFailed);
    });

    it('of save then remove, both failing, ends not saved with one toast', async () => {
      const toastError = vi.spyOn(toast, 'error');
      const queryClient = seededClient();
      const writes = holdWrites();
      const probe = mount(queryClient);

      await click(probe, true);
      await click(probe, false);
      await writes.arrived(1);
      writes.answer(0, 'error');
      await writes.arrived(2);

      expect(toastError).not.toHaveBeenCalled();

      writes.answer(1, 'error');
      await waitFor(() => expect(queryClient.isMutating()).toBe(0));

      expect(changes(probe.shown)).toEqual([false, true, false]);
      expect(toastError).toHaveBeenCalledTimes(1);
    });

    it('of remove after a confirmed save returns to saved, with one toast', async () => {
      const toastError = vi.spyOn(toast, 'error');
      const queryClient = seededClient();
      const writes = holdWrites();
      const probe = mount(queryClient);

      await click(probe, true);
      await click(probe, false);
      await writes.arrived(1);
      writes.answer(0, 'ok');
      await writes.arrived(2);
      writes.answer(1, 'error');
      await waitFor(() => expect(queryClient.isMutating()).toBe(0));

      expect(changes(probe.shown)).toEqual([false, true, false, true]);
      expect(probe.shown.at(-1)).toBe(true);
      expect(toastError).toHaveBeenCalledTimes(1);
      expect(queryClient.getQueryData(vacancyKeys.detail(VACANCY.id))).toMatchObject({
        isFavorite: true,
      });
    });

    it('with a later write waiting shows no toast and no flicker: the later write decides', async () => {
      const toastError = vi.spyOn(toast, 'error');
      const queryClient = seededClient();
      const writes = holdWrites();
      const probe = mount(queryClient);

      await click(probe, true);
      await click(probe, false);
      await click(probe, true);
      await writes.arrived(1);
      writes.answer(0, 'error');
      await writes.arrived(2);
      writes.answer(1, 'ok');
      await writes.arrived(3);
      writes.answer(2, 'ok');
      await waitFor(() => expect(queryClient.isMutating()).toBe(0));

      expect(toastError).not.toHaveBeenCalled();
      expect(changes(probe.shown)).toEqual([false, true, false, true]);
      expect(mockFavorites.has(VACANCY.id)).toBe(true);
    });

    it('touches only its own vacancy: a parallel save, pending or confirmed, is kept', async () => {
      const toastError = vi.spyOn(toast, 'error');
      const queryClient = seededClient();
      queryClient.setQueryData(vacancyKeys.detail(OTHER_VACANCY.id), OTHER_VACANCY);
      const writes = holdWrites();
      const first = createProbe();
      const second = createProbe();
      renderWithProviders(
        <>
          <Caller probe={first} />
          <Caller id={OTHER_VACANCY.id} probe={second} />
        </>,
        { queryClient },
      );

      act(() => {
        first.toggle();
        second.toggle();
      });
      await writes.arrived(2);
      writes.answerRequest(`POST ${VACANCY.id}`, 'error');
      await waitFor(() => expect(first.shown.at(-1)).toBe(false));

      expect(second.shown.at(-1)).toBe(true);
      expect(toastError).toHaveBeenCalledTimes(1);

      writes.answerRequest(`POST ${OTHER_VACANCY.id}`, 'ok');
      await waitFor(() => expect(queryClient.isMutating()).toBe(0));

      expect(second.shown.at(-1)).toBe(true);
      expect(changes(second.shown)).toEqual([false, true]);
      expect(queryClient.getQueryData(vacancyKeys.detail(OTHER_VACANCY.id))).toMatchObject({
        isFavorite: true,
      });
      expect(queryClient.getQueryData(vacancyKeys.detail(VACANCY.id))).toMatchObject({
        isFavorite: false,
      });
    });

    it('does not undo a parallel save that was confirmed first', async () => {
      const queryClient = seededClient();
      queryClient.setQueryData(vacancyKeys.detail(OTHER_VACANCY.id), OTHER_VACANCY);
      const writes = holdWrites();
      const first = createProbe();
      const second = createProbe();
      renderWithProviders(
        <>
          <Caller probe={first} />
          <Caller id={OTHER_VACANCY.id} probe={second} />
        </>,
        { queryClient },
      );

      act(() => {
        first.toggle();
        second.toggle();
      });
      await writes.arrived(2);
      writes.answerRequest(`POST ${OTHER_VACANCY.id}`, 'ok');
      await waitFor(() => expect(queryClient.isMutating()).toBe(1));
      writes.answerRequest(`POST ${VACANCY.id}`, 'error');
      await waitFor(() => expect(queryClient.isMutating()).toBe(0));

      expect(changes(second.shown)).toEqual([false, true]);
      expect(first.shown.at(-1)).toBe(false);
      expect(queryClient.getQueryData(vacancyKeys.detail(OTHER_VACANCY.id))).toMatchObject({
        isFavorite: true,
      });
    });
  });

  it('fails at once offline, with the toast and the old value back, instead of waiting for the connection', async () => {
    const toastError = vi.spyOn(toast, 'error');
    onlineManager.setOnline(false);
    const queryClient = seededClient();
    const writes = holdWrites();
    const probe = mount(queryClient);

    act(() => probe.toggle());
    await writes.arrived(1);
    writes.answer(0, 'network');
    await waitFor(() => expect(queryClient.isMutating()).toBe(0));

    expect(changes(probe.shown)).toEqual([false, true, false]);
    expect(toastError).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['detail', true],
    ['detail', false],
    ['list', true],
    ['list', false],
  ] as const)(
    'never shows the old value when a %s GET answers with it during the write (cached: %s)',
    async (source, isCached) => {
      const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false, staleTime: Infinity } },
      });
      const page = { items: [VACANCY], page: 1, pages: 1, total: 1 };
      const { queryKey } =
        source === 'detail' ? vacancyQueries.detail(VACANCY.id) : vacancyQueries.list({});
      const readStarted = createGate();
      const staleAnswer = createGate();
      const writes = holdWrites();
      const hold = (url: string, body: JsonBodyType) =>
        http.get(
          url,
          async () => {
            readStarted.release();
            await staleAnswer.promise;

            return HttpResponse.json(body);
          },
          { once: true },
        );

      server.use(
        hold(
          source === 'detail'
            ? buildApiUrl(`/vacancies/${VACANCY.id}`).href
            : buildApiUrl('/vacancies').href,
          source === 'detail' ? VACANCY : page,
        ),
      );
      if (isCached) {
        queryClient.setQueryData(queryKey, source === 'detail' ? VACANCY : page);
      }
      const probe = mount(queryClient, { source });

      try {
        if (isCached) {
          act(() => {
            void queryClient.invalidateQueries({ queryKey });
          });
        }
        await readStarted.promise;
        act(() => probe.toggle());
        await writes.arrived(1);
        staleAnswer.release();
        await waitFor(() => expect(queryClient.isFetching()).toBe(0));

        expect(changes(probe.shown)).toEqual([false, true]);

        writes.answer(0, 'ok');
        await waitFor(() => expect(queryClient.isMutating()).toBe(0));
        await waitFor(() => expect(queryClient.isFetching()).toBe(0));

        expect(changes(probe.shown)).toEqual([false, true]);
        expect(JSON.stringify(queryClient.getQueryData(queryKey))).toContain('"isFavorite":true');
      } finally {
        staleAnswer.release();
      }
    },
  );

  it.each([true, false])(
    'keeps the confirmed state when a cold detail GET overlaps the save (observed: %s)',
    async (isObserved) => {
      const readStarted = createGate();
      const staleResponse = createGate();
      const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false, staleTime: Infinity } },
      });
      const detail = vacancyQueries.detail(VACANCY.id);

      server.use(
        http.get(buildApiUrl(`/vacancies/${VACANCY.id}`).href, async () => {
          const isFavorite = mockFavorites.has(VACANCY.id);
          if (!isFavorite) {
            readStarted.release();
            await staleResponse.promise;
          }

          return HttpResponse.json({ ...VACANCY, isFavorite });
        }),
      );
      const probe = mount(queryClient, { source: 'none' });

      const prefetch = queryClient.query(detail).catch(noop);
      const observer = isObserved ? new QueryObserver(queryClient, detail) : undefined;
      const unsubscribe = observer?.subscribe(noop);
      try {
        await readStarted.promise;
        act(() => probe.toggle());
        await waitFor(() => expect(queryClient.isMutating()).toBe(0));
        staleResponse.release();
        await prefetch;

        if (observer) {
          await waitFor(() =>
            expect(observer.getCurrentResult().data).toMatchObject({ isFavorite: true }),
          );
        } else {
          await expect(queryClient.query(detail)).resolves.toMatchObject({ isFavorite: true });
        }
      } finally {
        staleResponse.release();
        unsubscribe?.();
      }
    },
  );

  it('preserves when cached pages were fetched, including those patched after the save', async () => {
    const queryClient = seededClient();
    const changedList = vacancyQueries.list({});
    const unrelatedList = vacancyQueries.list({ q: 'barista' });
    const unrelatedDetail = vacancyQueries.detail(OTHER_VACANCY.id);
    const updatedAt = Date.now() - 1000;
    const unrelatedPage = { items: [OTHER_VACANCY], page: 1, pages: 1, total: 1 };
    queryClient.setQueryData(
      changedList.queryKey,
      { ...unrelatedPage, items: [VACANCY] },
      { updatedAt },
    );
    queryClient.setQueryData(unrelatedList.queryKey, unrelatedPage, { updatedAt });
    queryClient.setQueryData(unrelatedDetail.queryKey, OTHER_VACANCY, { updatedAt });
    const probe = mount(queryClient, { source: 'none' });

    act(() => probe.toggle());
    await waitFor(() => expect(queryClient.isMutating()).toBe(0));

    expect(queryClient.getQueryData(changedList.queryKey)?.items).toMatchObject([
      { isFavorite: true },
    ]);
    expect(queryClient.getQueryState(changedList.queryKey)?.dataUpdatedAt).toBe(updatedAt);
    expect(queryClient.getQueryState(unrelatedList.queryKey)).toMatchObject({
      dataUpdatedAt: updatedAt,
      dataUpdateCount: 1,
    });
    expect(queryClient.getQueryState(unrelatedDetail.queryKey)?.isInvalidated).toBe(false);
  });

  it('keeps both confirmed states when writes to different vacancies finish out of order', async () => {
    const queryClient = seededClient();
    const list = vacancyQueries.list({});
    queryClient.setQueryData(list.queryKey, {
      items: [VACANCY, OTHER_VACANCY],
      page: 1,
      pages: 1,
      total: 2,
    });
    const firstResponse = createGate();
    const secondResponse = createGate();
    server.use(
      http.post(FAVORITE_URL, async ({ params }) => {
        const id = Number(params.id);
        await (id === VACANCY.id ? firstResponse.promise : secondResponse.promise);
        mockFavorites.add(id);

        return new HttpResponse(null, { status: HTTP_STATUS.NO_CONTENT });
      }),
    );
    const first = createProbe();
    const second = createProbe();
    renderWithProviders(
      <>
        <Caller probe={first} source="none" />
        <Caller id={OTHER_VACANCY.id} probe={second} source="none" />
      </>,
      { queryClient },
    );

    act(() => {
      first.toggle();
      second.toggle();
    });
    try {
      expect(queryClient.isMutating()).toBe(2);
      secondResponse.release();
      await waitFor(() => expect(queryClient.isMutating()).toBe(1));
      expect(queryClient.getQueryData(list.queryKey)?.items).toMatchObject([
        { isFavorite: false },
        { isFavorite: true },
      ]);
      firstResponse.release();
      await waitFor(() => expect(queryClient.isMutating()).toBe(0));
      expect(queryClient.getQueryData(list.queryKey)?.items).toMatchObject([
        { isFavorite: true },
        { isFavorite: true },
      ]);
    } finally {
      firstResponse.release();
      secondResponse.release();
    }
  });

  describe('a write that fails', () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    function seededWithList(): {
      queryClient: QueryClient;
      list: ReturnType<typeof vacancyQueries.list>;
    } {
      const queryClient = seededClient();
      const list = vacancyQueries.list({});

      queryClient.setQueryData(list.queryKey, { items: [VACANCY], page: 1, pages: 1, total: 1 });

      return { queryClient, list };
    }

    function renderCaller(queryClient: QueryClient): () => void {
      return mount(queryClient, { source: 'none' }).toggle;
    }

    it('times out after 10 s: the failure toast, the mutation done, and the vacancy’s lists and detail invalidated', async () => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
      const toastError = vi.spyOn(toast, 'error');
      const { queryClient, list } = seededWithList();
      server.use(http.post(FAVORITE_URL, () => new Promise<never>(() => {})));
      const toggle = renderCaller(queryClient);

      act(() => toggle());
      await vi.advanceTimersByTimeAsync(0);

      expect(queryClient.isMutating()).toBe(1);

      await vi.advanceTimersByTimeAsync(REQUEST_TIMEOUT_MS);
      // The abort settles the request on real ticks.
      while (queryClient.isMutating() > 0) {
        await waitForRealTick();
      }

      expect(toastError).toHaveBeenCalledWith(COPY.favorites.saveFailed);
      expect(queryClient.getQueryState(list.queryKey)?.isInvalidated).toBe(true);
      expect(queryClient.getQueryState(vacancyKeys.detail(VACANCY.id))?.isInvalidated).toBe(true);
      expect(queryClient.getQueryData(vacancyKeys.detail(VACANCY.id))).toMatchObject({
        isFavorite: false,
      });
    });

    it('invalidates the vacancy’s lists and detail on a dropped connection', async () => {
      const { queryClient, list } = seededWithList();
      server.use(http.post(FAVORITE_URL, () => HttpResponse.error()));
      const toggle = renderCaller(queryClient);

      act(() => toggle());
      await waitFor(() => expect(queryClient.isMutating()).toBe(0));

      expect(queryClient.getQueryState(list.queryKey)?.isInvalidated).toBe(true);
      expect(queryClient.getQueryState(vacancyKeys.detail(VACANCY.id))?.isInvalidated).toBe(true);
    });

    it('with a later write queued shows no toast but still invalidates the lists and detail', async () => {
      const toastError = vi.spyOn(toast, 'error');
      const { queryClient, list } = seededWithList();
      const writes = holdWrites();
      const toggle = renderCaller(queryClient);

      act(() => toggle());
      act(() => toggle());
      await writes.arrived(1);
      writes.answer(0, 'network');
      await writes.arrived(2);

      expect(toastError).not.toHaveBeenCalled();
      expect(queryClient.getQueryState(list.queryKey)?.isInvalidated).toBe(true);
      expect(queryClient.getQueryState(vacancyKeys.detail(VACANCY.id))?.isInvalidated).toBe(true);

      writes.answer(1, 'ok');
      await waitFor(() => expect(queryClient.isMutating()).toBe(0));
    });

    it('leaves the cache alone when the server answered with an error', async () => {
      const { queryClient, list } = seededWithList();
      server.use(
        http.post(FAVORITE_URL, () => new HttpResponse(null, { status: HTTP_STATUS.SERVER_ERROR })),
      );
      const toggle = renderCaller(queryClient);

      act(() => toggle());
      await waitFor(() => expect(queryClient.isMutating()).toBe(0));

      expect(queryClient.getQueryState(list.queryKey)?.isInvalidated).toBe(false);
      expect(queryClient.getQueryState(vacancyKeys.detail(VACANCY.id))?.isInvalidated).toBe(false);
    });
  });
});
