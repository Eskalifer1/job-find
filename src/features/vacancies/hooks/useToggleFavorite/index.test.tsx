import { noop, QueryClient, QueryObserver } from '@tanstack/react-query';
import { act, waitFor } from '@testing-library/react';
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
const OTHER_VACANCY = vacancyFixture(2);

function Caller({
  id = VACANCY.id,
  onReady,
}: {
  id?: number;
  onReady: (setFavorite: (isFavorite: boolean) => void) => void;
}) {
  onReady(useToggleFavorite(id).setFavorite);

  return null;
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

describe('useToggleFavorite', () => {
  it('still writes the cache when the component unmounted while the request was in flight', async () => {
    const { promise, release } = createGate();
    let setFavorite: (isFavorite: boolean) => void = () => undefined;
    const queryClient = seededClient();

    server.use(
      http.post(FAVORITE_URL, async ({ params }) => {
        await promise;
        mockFavorites.add(Number(params.id));

        return new HttpResponse(null, { status: HTTP_STATUS.NO_CONTENT });
      }),
    );
    const { unmount } = renderWithProviders(
      <Caller
        onReady={(next) => {
          setFavorite = next;
        }}
      />,
      { queryClient },
    );

    act(() => setFavorite(true));
    unmount();
    release();

    await waitFor(() =>
      expect(queryClient.getQueryData(vacancyKeys.detail(VACANCY.id))).toMatchObject({
        isFavorite: true,
      }),
    );
  });

  it('sends one write for two activations before the pending state renders', async () => {
    const queryClient = seededClient();
    let requests = 0;
    server.use(
      http.post(FAVORITE_URL, () => {
        requests += 1;

        return new HttpResponse(null, { status: HTTP_STATUS.NO_CONTENT });
      }),
    );
    let setFavorite: (isFavorite: boolean) => void = noop;
    renderWithProviders(
      <Caller
        onReady={(next) => {
          setFavorite = next;
        }}
      />,
      { queryClient },
    );

    act(() => {
      setFavorite(true);
      setFavorite(true);
    });
    await waitFor(() => expect(queryClient.isMutating()).toBe(0));

    expect(requests).toBe(1);
  });

  it.each([true, false])(
    'keeps the confirmed state when a cold detail GET overlaps the save (observed: %s)',
    async (isObserved) => {
      const readStarted = createGate();
      const staleResponse = createGate();
      const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false, staleTime: Infinity } },
      });
      const detail = vacancyQueries.detail(VACANCY.id);
      let setFavorite: (isFavorite: boolean) => void = noop;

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
      renderWithProviders(
        <Caller
          onReady={(next) => {
            setFavorite = next;
          }}
        />,
        { queryClient },
      );

      const prefetch = queryClient.query(detail).catch(noop);
      const observer = isObserved ? new QueryObserver(queryClient, detail) : undefined;
      const unsubscribe = observer?.subscribe(noop);
      try {
        await readStarted.promise;
        act(() => setFavorite(true));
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
    let setFavorite: (isFavorite: boolean) => void = noop;
    renderWithProviders(
      <Caller
        onReady={(next) => {
          setFavorite = next;
        }}
      />,
      { queryClient },
    );

    act(() => setFavorite(true));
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
    let saveFirst: (isFavorite: boolean) => void = noop;
    let saveSecond: (isFavorite: boolean) => void = noop;
    renderWithProviders(
      <>
        <Caller
          onReady={(next) => {
            saveFirst = next;
          }}
        />
        <Caller
          id={OTHER_VACANCY.id}
          onReady={(next) => {
            saveSecond = next;
          }}
        />
      </>,
      { queryClient },
    );

    act(() => {
      saveFirst(true);
      saveSecond(true);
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

    function renderCaller(queryClient: QueryClient): () => (isFavorite: boolean) => void {
      let setFavorite: (isFavorite: boolean) => void = noop;

      renderWithProviders(
        <Caller
          onReady={(next) => {
            setFavorite = next;
          }}
        />,
        { queryClient },
      );

      return () => setFavorite;
    }

    it('times out after 10 s: the failure toast, the mutation done, and the vacancy’s lists and detail invalidated', async () => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
      const toastError = vi.spyOn(toast, 'error');
      const { queryClient, list } = seededWithList();
      server.use(http.post(FAVORITE_URL, () => new Promise<never>(() => {})));
      const setFavorite = renderCaller(queryClient);

      act(() => setFavorite()(true));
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
      const setFavorite = renderCaller(queryClient);

      act(() => setFavorite()(true));
      await waitFor(() => expect(queryClient.isMutating()).toBe(0));

      expect(queryClient.getQueryState(list.queryKey)?.isInvalidated).toBe(true);
      expect(queryClient.getQueryState(vacancyKeys.detail(VACANCY.id))?.isInvalidated).toBe(true);
    });

    it('leaves the cache alone when the server answered with an error', async () => {
      const { queryClient, list } = seededWithList();
      server.use(
        http.post(FAVORITE_URL, () => new HttpResponse(null, { status: HTTP_STATUS.SERVER_ERROR })),
      );
      const setFavorite = renderCaller(queryClient);

      act(() => setFavorite()(true));
      await waitFor(() => expect(queryClient.isMutating()).toBe(0));

      expect(queryClient.getQueryState(list.queryKey)?.isInvalidated).toBe(false);
      expect(queryClient.getQueryState(vacancyKeys.detail(VACANCY.id))?.isInvalidated).toBe(false);
    });
  });
});
