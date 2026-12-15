import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw/http';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { buildApiUrl } from '@/api/client/buildApiUrl';
import { REQUEST_TIMEOUT_MS } from '@/api/client/sendRequest';
import { queryClient } from '@/app/queryClient';
import { server } from '@/mocks/server';
import { COPY } from '@/shared/copy';
import { vacancyFixture } from '@/test/vacancyFixture';

import { App } from '.';

const API_ORIGIN = 'https://api.example.test';

describe('App', () => {
  afterEach(() => {
    // Tests on the statically imported App share this cache, so a cached page would leak on.
    queryClient.clear();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.resetModules();
    window.history.pushState({}, '', '/');
  });

  // Opens `path` with the details chunk held; an `apiUrl` sets API mode, none is demo mode.
  async function openWithHeldChunk(path: string, apiUrl: string | null = null) {
    if (apiUrl) {
      vi.stubEnv('VITE_API_BASE_URL', apiUrl);
    }
    window.history.pushState({}, '', path);
    vi.resetModules();
    const loader = await import('@/app/loadVacancyDetailsPage');
    const loadDetails = loader.loadVacancyDetailsPage;
    let release: () => void = () => undefined;
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    vi.spyOn(loader, 'loadVacancyDetailsPage').mockImplementation(async () => {
      await held;
      return loadDetails();
    });
    const { App: RoutedApp } = await import('.');
    const view = render(<RoutedApp />);

    return { ...view, release };
  }

  it('renders the vacancy list at /', async () => {
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: COPY.list.title })).toBeInTheDocument();
    expect((await screen.findAllByRole('article')).length).toBeGreaterThan(0);
    expect(screen.getByRole('main')).toBeInTheDocument();
  });

  it('mounts one toaster for the failure toasts', async () => {
    render(<App />);
    await screen.findAllByRole('article');

    expect(screen.getAllByRole('region', { name: /^Сповіщення/ })).toHaveLength(1);
  });

  it('asks the browser to preload the details chunk when it is idle', async () => {
    const requestIdleCallback = vi.fn(() => 1);
    vi.stubGlobal('requestIdleCallback', requestIdleCallback);
    vi.stubGlobal('cancelIdleCallback', vi.fn());

    const { unmount } = render(<App />);
    await screen.findAllByRole('article');

    expect(requestIdleCallback).toHaveBeenCalledTimes(1);
    // Unmounting cancels the callback, which needs the stub still in place.
    unmount();
  });

  it('shows the demo banner above the page when the API URL is empty', async () => {
    render(<App />);

    expect(screen.getByText(COPY.demo.banner)).toBeVisible();
    await screen.findAllByRole('article');
  });

  it('shows no banner when an API URL is set', async () => {
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.example.test');
    vi.resetModules();
    const { App: ConfiguredApp } = await import('.');

    render(<ConfiguredApp />);

    expect(screen.getByRole('heading', { level: 1, name: COPY.list.title })).toBeInTheDocument();
    expect(screen.queryByText(COPY.demo.banner)).not.toBeInTheDocument();
  });

  it.each(['/foo', '/vacancies', '/vacancies/1/extra'])(
    'shows the not-found page in the shell at %s',
    async (path) => {
      window.history.pushState({}, '', path);
      vi.resetModules();
      const { App: RoutedApp } = await import('.');

      render(<RoutedApp />);

      const heading = screen.getByRole('heading', { level: 1, name: COPY.notFound.title });

      expect(screen.getByRole('main')).toContainElement(heading);
      expect(screen.getByRole('link', { name: COPY.nav.backToList })).toHaveAttribute('href', '/');
      expect(screen.getByText(COPY.demo.banner)).toBeVisible();
    },
  );

  describe('a read that never answers', () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    it('shows the error block after 10 s, without a retry of its own, and asks again on the button', async () => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
      const calls = { count: 0 };
      server.use(
        http.get(buildApiUrl('/vacancies').href, () => {
          calls.count += 1;

          return new Promise<never>(() => {});
        }),
      );

      render(<App />);
      await vi.advanceTimersByTimeAsync(REQUEST_TIMEOUT_MS - 1);

      expect(queryClient.isFetching()).toBe(1);

      await vi.advanceTimersByTimeAsync(1);
      // Past every backoff delay a retry would wait.
      await vi.advanceTimersByTimeAsync(30_000);
      // Fake timers hold back the render of the settled query; real ones let it through.
      vi.useRealTimers();

      expect(await screen.findByText(COPY.list.errorMessage)).toBeInTheDocument();
      expect(calls.count).toBe(1);

      await userEvent.setup().click(screen.getByRole('button', { name: COPY.list.retry }));

      await vi.waitFor(() => expect(calls.count).toBe(2));
    });
  });

  describe('the vacancy details route', () => {
    async function openAt(path: string) {
      window.history.pushState({}, '', path);
      vi.resetModules();
      const { App: RoutedApp } = await import('.');

      return render(<RoutedApp />);
    }

    it('loads the details page lazily inside the shell', async () => {
      const { title } = vacancyFixture(1);

      await openAt('/vacancies/1');

      const heading = await screen.findByRole('heading', { level: 1, name: title });

      expect(screen.getByRole('main')).toContainElement(heading);
      expect(screen.getByRole('link', { name: COPY.nav.backToList })).toHaveAttribute('href', '/');
      expect(screen.getByText(COPY.demo.banner)).toBeVisible();
    });

    it('focuses the back link in details and restores focus to the originating card', async () => {
      const user = userEvent.setup();
      const { title } = vacancyFixture(1);

      await openAt('/?q=React');
      const card = await screen.findByRole('link', { name: title });
      card.focus();

      await user.keyboard('{Enter}');
      await screen.findByRole('heading', { level: 1, name: title });

      // `useRouteFocus` moves focus in an effect, which can run just after the page is in the DOM.
      await vi.waitFor(() =>
        expect(screen.getByRole('link', { name: COPY.nav.backToList })).toHaveFocus(),
      );

      await user.keyboard('{Enter}');

      await vi.waitFor(() => expect(screen.getByRole('link', { name: title })).toHaveFocus());
      expect(window.location.search).toBe('?q=React');
    });

    it('draws the shell, the back link and a skeleton while the chunk loads, then the page', async () => {
      await openAt('/vacancies/1');

      expect(screen.getByText(COPY.demo.banner)).toBeVisible();
      expect(screen.getByRole('main')).toContainElement(
        screen.getByRole('link', { name: COPY.nav.backToList }),
      );
      expect(screen.getByRole('status')).toHaveTextContent(COPY.details.loading);
      expect(document.title).toBe(COPY.details.loading);
      expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
      expect(document.querySelector('[aria-busy="true"]')).toBeInTheDocument();

      await screen.findByRole('heading', { level: 1, name: vacancyFixture(1).title });
    });

    it('keeps keyboard focus in details when the lazy route replaces its loading view', async () => {
      const { release } = await openWithHeldChunk('/vacancies/1');
      const user = userEvent.setup();

      await user.tab();
      expect(screen.getByRole('link', { name: COPY.nav.backToList })).toHaveFocus();
      release();

      await screen.findByRole('heading', { level: 1, name: vacancyFixture(1).title });
      expect(screen.getByRole('main').contains(document.activeElement)).toBe(true);
      await user.tab();
      expect(screen.getByRole('link', { name: COPY.nav.backToList })).toHaveFocus();
    });

    it('shows the not-found message for an id that is not a number', async () => {
      await openAt('/vacancies/abc');

      expect(
        await screen.findByRole('heading', { level: 1, name: COPY.details.notFoundTitle }),
      ).toBeVisible();
    });
  });

  describe('the early vacancy request', () => {
    // Answers `GET <url>` with the first vacancy, or `status`, and counts the requests.
    function countDetailRequests(url: string, status = 200) {
      const calls = { count: 0 };

      server.use(
        http.get(url, () => {
          calls.count += 1;

          return status === 200
            ? HttpResponse.json(vacancyFixture(1))
            : new HttpResponse(null, { status });
        }),
      );

      return calls;
    }

    it('sends the request before the chunk has loaded and shows its answer from that one request', async () => {
      const calls = countDetailRequests(`${API_ORIGIN}/vacancies/1`);
      const { release } = await openWithHeldChunk('/vacancies/1', API_ORIGIN);

      await vi.waitFor(() => expect(calls.count).toBe(1));
      expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
      release();

      expect(
        await screen.findByRole('heading', { level: 1, name: vacancyFixture(1).title }),
      ).toBeVisible();
      expect(calls.count).toBe(1);
    });

    it.each(['abc', '0', '007'])('sends no request for the id %s', async (id) => {
      const calls = countDetailRequests(`${API_ORIGIN}/vacancies/:id`);
      const { release } = await openWithHeldChunk(`/vacancies/${id}`, API_ORIGIN);

      release();

      expect(
        await screen.findByRole('heading', { level: 1, name: COPY.details.notFoundTitle }),
      ).toBeVisible();
      expect(calls.count).toBe(0);
    });

    it("shows the page's not-found state, not the root error, when the early request answers 404", async () => {
      const calls = countDetailRequests(`${API_ORIGIN}/vacancies/1`, 404);
      const { release } = await openWithHeldChunk('/vacancies/1', API_ORIGIN);

      await vi.waitFor(() => expect(calls.count).toBe(1));
      release();

      expect(
        await screen.findByRole('heading', { level: 1, name: COPY.details.notFoundTitle }),
      ).toBeVisible();
      expect(screen.queryByText(COPY.error.title)).not.toBeInTheDocument();
    });

    it("shows the page's error with a working retry, not the root error, when the early request answers 400", async () => {
      const user = userEvent.setup();
      const calls = countDetailRequests(`${API_ORIGIN}/vacancies/1`, 400);
      const { release } = await openWithHeldChunk('/vacancies/1', API_ORIGIN);

      await vi.waitFor(() => expect(calls.count).toBe(1));
      release();

      const retry = await screen.findByRole('button', { name: COPY.list.retry });

      expect(screen.getByText(COPY.details.errorMessage)).toBeVisible();
      expect(screen.queryByText(COPY.error.title)).not.toBeInTheDocument();
      server.use(http.get(`${API_ORIGIN}/vacancies/1`, () => HttpResponse.json(vacancyFixture(1))));
      await user.click(retry);

      expect(
        await screen.findByRole('heading', { level: 1, name: vacancyFixture(1).title }),
      ).toBeVisible();
    });

    it('sends nothing before the chunk loads in demo mode, where the mock worker may not run yet', async () => {
      const calls = countDetailRequests(`${window.location.origin}/api/vacancies/1`);
      const { release } = await openWithHeldChunk('/vacancies/1', null);

      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(calls.count).toBe(0);
      release();

      expect(
        await screen.findByRole('heading', { level: 1, name: vacancyFixture(1).title }),
      ).toBeVisible();
      expect(calls.count).toBe(1);
    });
  });
});
