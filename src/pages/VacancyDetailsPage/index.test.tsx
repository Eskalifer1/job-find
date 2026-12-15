import { QueryClient } from '@tanstack/react-query';
import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw/http';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { buildApiUrl } from '@/api/client/buildApiUrl';
import { HTTP_STATUS } from '@/api/client/httpStatus';
import { REQUEST_TIMEOUT_MS } from '@/api/client/sendRequest';
import { vacancyQueries } from '@/api/vacancies/vacancyQueries';
import type { Vacancy } from '@/api/vacancies/vacancySchema';
import { FROM_LIST_STATE } from '@/features/vacancies/lib/fromListState';
import { vacancyDetailQuery } from '@/features/vacancies/lib/vacancyDetailQuery';
import { mockFavorites } from '@/mocks/mockFavorites';
import { server } from '@/mocks/server';
import { ROUTES, vacancyPath } from '@/shared/constants/routes';
import { COPY } from '@/shared/copy';
import { renderWithProviders } from '@/test/renderWithProviders';
import { vacancyFixture } from '@/test/vacancyFixture';
import { waitForRealTick } from '@/test/waitForRealTick';

import { VacancyDetailsPage } from '.';

const DETAIL_URL = buildApiUrl('/vacancies/:id').href;
const LISTED = vacancyFixture(1);
const ANSWERED: Vacancy = { ...LISTED, title: 'Senior React Developer (оновлено)' };

function createQueryClient(): QueryClient {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } });
}

function openDetails(id: number | string, queryClient?: QueryClient) {
  return renderWithProviders(<VacancyDetailsPage />, {
    url: typeof id === 'number' ? vacancyPath(id) : `${ROUTES.VACANCIES}/${id}`,
    routePath: ROUTES.VACANCY,
    ...(queryClient ? { queryClient } : {}),
  });
}

function seedListPage(queryClient: QueryClient, page: number, items: Vacancy[]): void {
  queryClient.setQueryData(vacancyQueries.list({ page }).queryKey, {
    items,
    total: 35,
    page,
    pages: 4,
  });
}

/** Answers `GET /vacancies/:id` with `vacancy` only once `release` is called; counts the requests. */
function holdDetailAnswer(vacancy: Vacancy) {
  const requested: string[] = [];
  let release: () => void = () => undefined;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });

  server.use(
    http.get(DETAIL_URL, async ({ params }) => {
      requested.push(String(params.id));
      await gate;

      return HttpResponse.json(vacancy);
    }),
  );

  return { requested, release };
}

function answerDetail(vacancy: Vacancy): void {
  server.use(http.get(DETAIL_URL, () => HttpResponse.json(vacancy)));
}

function recordDetailRequests(): string[] {
  const requested: string[] = [];

  server.use(
    http.get(DETAIL_URL, ({ params }) => {
      requested.push(String(params.id));
    }),
  );

  return requested;
}

const heading = () => screen.getByRole('heading', { level: 1 });
const settle = () => new Promise((resolve) => setTimeout(resolve, 100));

describe('VacancyDetailsPage', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  describe('opened from a cached list page', () => {
    it('shows the listed vacancy at once, then the answer replaces it', async () => {
      const queryClient = createQueryClient();
      seedListPage(queryClient, 1, [LISTED]);
      const { requested, release } = holdDetailAnswer(ANSWERED);

      const { container } = openDetails(LISTED.id, queryClient);

      expect(heading()).toHaveTextContent(LISTED.title);
      expect(screen.getByRole('status')).toHaveTextContent(COPY.details.loading);
      expect(container.querySelector('[aria-busy="true"]')).toBeInTheDocument();
      expect(document.title).toBe(LISTED.title);

      await waitFor(() => expect(requested).toEqual([String(LISTED.id)]));
      release();

      expect(await screen.findByRole('heading', { level: 1, name: ANSWERED.title })).toBeVisible();
      expect(screen.getByRole('status')).toHaveTextContent(
        `Вакансію «${ANSWERED.title}» завантажено`,
      );
      expect(container.querySelector('[aria-busy="true"]')).not.toBeInTheDocument();
      expect(document.title).toBe(ANSWERED.title);
    });

    it('finds the vacancy on a page other than the first, under any filters', async () => {
      const queryClient = createQueryClient();
      const other = vacancyFixture(22);
      seedListPage(queryClient, 1, [LISTED]);
      queryClient.setQueryData(vacancyQueries.list({ q: 'розробник', page: 3 }).queryKey, {
        items: [vacancyFixture(5), other],
        total: 12,
        page: 3,
        pages: 3,
      });
      const { release } = holdDetailAnswer(other);

      const { container } = openDetails(other.id, queryClient);

      expect(heading()).toHaveTextContent(other.title);
      expect(screen.getByRole('status')).toHaveTextContent(COPY.details.loading);
      release();
      await waitFor(() =>
        expect(container.querySelector('[aria-busy="true"]')).not.toBeInTheDocument(),
      );
    });

    it.each([
      ['a 503', () => new HttpResponse(null, { status: HTTP_STATUS.SERVER_ERROR + 3 })],
      ['a network error', () => HttpResponse.error()],
    ])(
      'keeps the listed copy, and a working save button, when the request fails with %s',
      async (_label, respond) => {
        const queryClient = createQueryClient();
        seedListPage(queryClient, 1, [LISTED]);
        const requested: string[] = [];
        server.use(
          http.get(DETAIL_URL, ({ params }) => {
            requested.push(String(params.id));

            return respond();
          }),
          http.post(buildApiUrl('/favorites/:id').href, ({ params }) => {
            mockFavorites.add(Number(params.id));

            return new HttpResponse(null, { status: HTTP_STATUS.NO_CONTENT });
          }),
        );

        const { container } = openDetails(LISTED.id, queryClient);
        await waitFor(() => expect(requested).toEqual([String(LISTED.id)]));
        await waitFor(() => expect(queryClient.isFetching()).toBe(0));

        expect(heading()).toHaveTextContent(LISTED.title);
        expect(screen.queryByText(COPY.details.errorMessage)).not.toBeInTheDocument();
        expect(container.querySelector('[aria-busy="true"]')).not.toBeInTheDocument();
        const toggle = screen.getByRole('button', { name: COPY.favorites.save });

        await userEvent.click(toggle);

        expect(
          await screen.findByRole('button', { name: COPY.favorites.saved }),
        ).toBeInTheDocument();
        expect(heading()).toHaveTextContent(LISTED.title);
      },
    );

    it('keeps the listed copy when the request times out', async () => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
      const queryClient = createQueryClient();
      seedListPage(queryClient, 1, [LISTED]);
      server.use(http.get(DETAIL_URL, () => new Promise<never>(() => {})));

      openDetails(LISTED.id, queryClient);
      await vi.advanceTimersByTimeAsync(REQUEST_TIMEOUT_MS);
      while (queryClient.isFetching() > 0) {
        await waitForRealTick();
      }
      vi.useRealTimers();

      expect(queryClient.getQueryState(vacancyQueries.detail(LISTED.id).queryKey)?.status).toBe(
        'error',
      );
      expect(heading()).toHaveTextContent(LISTED.title);
      expect(screen.queryByText(COPY.details.errorMessage)).not.toBeInTheDocument();
    });

    it('replaces the listed copy with the not-found message when the answer is 404', async () => {
      const queryClient = createQueryClient();
      seedListPage(queryClient, 1, [LISTED]);
      server.use(http.get(DETAIL_URL, () => new HttpResponse(null, { status: 404 })));

      openDetails(LISTED.id, queryClient);

      expect(
        await screen.findByRole('heading', { name: COPY.details.notFoundTitle }),
      ).toBeVisible();
      expect(screen.queryByRole('button', { name: COPY.favorites.save })).not.toBeInTheDocument();
    });
  });

  describe('opened with nothing cached', () => {
    it('shows a skeleton and a status note, with a neutral title, until the answer lands', async () => {
      const { release } = holdDetailAnswer(LISTED);

      const { container } = openDetails(LISTED.id);

      const status = screen.getByRole('status');
      expect(status).toHaveTextContent(COPY.details.loading);
      expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
      expect(container.querySelector('[aria-hidden="true"]')).toBeInTheDocument();
      expect(document.title).toBe(COPY.details.loading);

      release();

      expect(await screen.findByRole('heading', { level: 1, name: LISTED.title })).toBeVisible();
      expect(screen.getByRole('status')).toBe(status);
      expect(status).toHaveTextContent(`Вакансію «${LISTED.title}» завантажено`);
      expect(document.title).toBe(LISTED.title);
    });

    it('renders a detail the hover prefetch cached, with no request', async () => {
      const queryClient = createQueryClient();
      queryClient.setQueryData(vacancyQueries.detail(LISTED.id).queryKey, LISTED);
      const requested = recordDetailRequests();

      openDetails(LISTED.id, queryClient);

      expect(heading()).toHaveTextContent(LISTED.title);
      expect(screen.queryByText(COPY.details.loading)).not.toBeInTheDocument();
      expect(requested).toEqual([]);
    });
  });

  describe('a vacancy that is not there', () => {
    it('says so, with a link to the list, when the API answers 404', async () => {
      openDetails(99999);

      expect(
        await screen.findByRole('heading', { level: 1, name: COPY.details.notFoundTitle }),
      ).toBeVisible();
      expect(screen.getByRole('link', { name: COPY.nav.backToList })).toHaveAttribute('href', '/');
      expect(document.title).toBe(COPY.details.notFoundTitle);
    });

    it('keeps a keyboard position when the loading back link is replaced by a 404', async () => {
      const user = userEvent.setup();
      let release: () => void = () => undefined;
      const hold = new Promise<void>((resolve) => {
        release = resolve;
      });
      server.use(
        http.get(DETAIL_URL, async () => {
          await hold;
          return new HttpResponse(null, { status: HTTP_STATUS.NOT_FOUND });
        }),
      );
      openDetails(99999);

      await user.tab();
      expect(screen.getByRole('link', { name: COPY.nav.backToList })).toHaveFocus();
      release();

      expect(
        await screen.findByRole('heading', { name: COPY.details.notFoundTitle }),
      ).toBeVisible();
      expect(document.activeElement).not.toBe(document.body);
      await user.tab();
      expect(screen.getByRole('link', { name: COPY.nav.backToList })).toHaveFocus();
    });

    it.each(['abc', '0', '1.5', '-3', '1e2'])(
      'says so for the id "%s" without sending a request',
      async (id) => {
        const requested = recordDetailRequests();

        openDetails(id);

        expect(
          screen.getByRole('heading', { level: 1, name: COPY.details.notFoundTitle }),
        ).toBeVisible();
        expect(screen.getByRole('link', { name: COPY.nav.backToList })).toHaveAttribute(
          'href',
          '/',
        );
        await act(async () => {
          await new Promise((resolve) => setTimeout(resolve, 20));
        });
        expect(requested).toEqual([]);
      },
    );
  });

  describe('a vacancy that is gone after it was cached', () => {
    it('says so when the refetch answers 404, not showing the cached copy', async () => {
      const queryClient = createQueryClient();
      queryClient.setQueryData(vacancyQueries.detail(LISTED.id).queryKey, LISTED);
      server.use(http.get(DETAIL_URL, () => new HttpResponse(null, { status: 404 })));

      openDetails(LISTED.id, queryClient);

      expect(
        await screen.findByRole('heading', { name: COPY.details.notFoundTitle }),
      ).toBeVisible();
      expect(screen.queryByRole('heading', { name: LISTED.title })).not.toBeInTheDocument();
    });

    it('keeps the cached vacancy when the refetch fails another way', async () => {
      const queryClient = createQueryClient();
      queryClient.setQueryData(vacancyQueries.detail(LISTED.id).queryKey, LISTED);
      server.use(
        http.get(DETAIL_URL, () => new HttpResponse(null, { status: HTTP_STATUS.SERVER_ERROR })),
      );

      openDetails(LISTED.id, queryClient);
      await waitFor(() => expect(queryClient.isFetching()).toBe(0));

      expect(heading()).toHaveTextContent(LISTED.title);
      expect(screen.queryByText(COPY.details.errorMessage)).not.toBeInTheDocument();
    });
  });

  describe('a direct visit whose early request failed before the page mounted', () => {
    function countDetailRequestsAnswering(status: number): string[] {
      const requested: string[] = [];

      server.use(
        http.get(DETAIL_URL, ({ params }) => {
          requested.push(String(params.id));

          return new HttpResponse(null, { status });
        }),
      );

      return requested;
    }

    it('shows the 404 it holds, with one request in all', async () => {
      const queryClient = createQueryClient();
      const requested = countDetailRequestsAnswering(404);
      // What the route's loader does while the page's chunk loads.
      await queryClient.query(vacancyDetailQuery(queryClient, LISTED.id)).catch(() => undefined);

      openDetails(LISTED.id, queryClient);

      expect(
        await screen.findByRole('heading', { name: COPY.details.notFoundTitle }),
      ).toBeVisible();
      await settle();
      expect(requested).toEqual([String(LISTED.id)]);
    });

    it('shows its error without asking again, and asks again on the retry button', async () => {
      const queryClient = createQueryClient();
      const requested = countDetailRequestsAnswering(HTTP_STATUS.SERVER_ERROR);
      await queryClient.query(vacancyDetailQuery(queryClient, LISTED.id)).catch(() => undefined);

      openDetails(LISTED.id, queryClient);

      expect(await screen.findByText(COPY.details.errorMessage)).toBeVisible();
      await settle();
      expect(requested).toHaveLength(1);

      await userEvent.click(screen.getByRole('button', { name: COPY.list.retry }));

      await waitFor(() => expect(requested).toHaveLength(2));
    });
  });

  describe('a request that fails', () => {
    it('shows a message and a retry that asks again and keeps focus on the page', async () => {
      server.use(
        http.get(DETAIL_URL, () => new HttpResponse(null, { status: HTTP_STATUS.SERVER_ERROR }), {
          once: true,
        }),
      );
      const { container } = openDetails(LISTED.id);

      expect(await screen.findByText(COPY.details.errorMessage)).toBeVisible();
      expect(document.title).toBe(COPY.error.title);
      const retry = screen.getByRole('button', { name: COPY.list.retry });
      retry.focus();

      await userEvent.click(retry);

      expect(await screen.findByRole('heading', { level: 1, name: LISTED.title })).toBeVisible();
      expect(screen.queryByText(COPY.details.errorMessage)).not.toBeInTheDocument();
      expect(container.querySelector('[tabindex="-1"]')).toHaveFocus();
    });

    it('keeps focus and announces a missing vacancy when a retry returns 404', async () => {
      const user = userEvent.setup();
      server.use(
        http.get(DETAIL_URL, () => new HttpResponse(null, { status: HTTP_STATUS.SERVER_ERROR }), {
          once: true,
        }),
      );
      const { container } = openDetails(99999);
      const retry = await screen.findByRole('button', { name: COPY.list.retry });
      const status = screen.getByRole('status');
      const region = container.querySelector('[tabindex="-1"]');
      retry.focus();

      await user.keyboard('{Enter}');

      expect(
        await screen.findByRole('heading', { name: COPY.details.notFoundTitle }),
      ).toBeVisible();
      expect(screen.getByRole('status')).toBe(status);
      expect(status).toHaveTextContent(COPY.details.notFoundTitle);
      expect(region).toHaveFocus();
      await user.tab();
      expect(screen.getByRole('link', { name: COPY.nav.backToList })).toHaveFocus();
    });

    it('treats a network failure like any other error', async () => {
      server.use(http.get(DETAIL_URL, () => HttpResponse.error()));

      openDetails(LISTED.id);

      expect(await screen.findByRole('button', { name: COPY.list.retry })).toBeVisible();
    });

    it('treats an answer that breaks the schema as an error', async () => {
      server.use(http.get(DETAIL_URL, () => HttpResponse.json({ id: LISTED.id })));

      openDetails(LISTED.id);

      expect(await screen.findByRole('button', { name: COPY.list.retry })).toBeVisible();
    });
  });

  describe('the content', () => {
    it('shows the title, company, facts and the absolute Kyiv date', async () => {
      answerDetail({
        ...LISTED,
        city: { id: 1, name: 'Київ' },
        remote: true,
        salary: { from: 25000, to: 35000 },
        publishedAt: '2026-11-27T22:30:00Z',
      });

      openDetails(LISTED.id);

      expect(await screen.findByRole('heading', { level: 1, name: LISTED.title })).toBeVisible();
      expect(screen.getByText(LISTED.company.name)).toBeVisible();
      expect(screen.getByText(COPY.details.factCity).nextElementSibling).toHaveTextContent(
        'Київ · Віддалено',
      );
      expect(screen.getByText(COPY.details.factSalary).nextElementSibling).toHaveTextContent(
        '25 000 – 35 000 грн',
      );
      const published = screen.getByText(COPY.details.factPublished).nextElementSibling;

      expect(published).toHaveTextContent(/^28 листопада 2026$/);
      expect(published?.querySelector('time')).toHaveAttribute('datetime', '2026-11-27T22:30:00Z');
    });

    it('draws no fact for a missing salary or location', async () => {
      answerDetail({ ...LISTED, city: null, remote: false, salary: null });

      openDetails(LISTED.id);

      await screen.findByRole('heading', { level: 1 });
      expect(screen.queryByText(COPY.details.factCity)).not.toBeInTheDocument();
      expect(screen.queryByText(COPY.details.factSalary)).not.toBeInTheDocument();
      expect(screen.getByText(COPY.details.factPublished)).toBeVisible();
    });

    it('shows the whole title, however long, and all nine tags', async () => {
      const longTitled = vacancyFixture(8);
      const nineTagged = { ...vacancyFixture(10) };
      answerDetail({ ...nineTagged, title: longTitled.title });

      openDetails(10);

      expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(longTitled.title);
      expect(
        within(screen.getByRole('list', { name: COPY.card.tags })).getAllByRole('listitem'),
      ).toHaveLength(9);
    });

    it('splits the description into paragraphs, drops blank lines and shows markup as text', async () => {
      answerDetail({
        ...LISTED,
        description: 'a\n\n <b>b</b>\n<img src=x onerror=alert(1)>\n',
      });

      const { container } = openDetails(LISTED.id);

      await screen.findByRole('heading', { level: 2, name: COPY.details.descriptionHeading });
      const paragraphs = Array.from(container.querySelectorAll('section p'));

      expect(paragraphs.map((paragraph) => paragraph.textContent)).toEqual([
        'a',
        '<b>b</b>',
        '<img src=x onerror=alert(1)>',
      ]);
      expect(container.querySelector('section b, section img')).not.toBeInTheDocument();
    });

    it('draws no description section for an empty description', async () => {
      answerDetail({ ...LISTED, description: '\n \n' });

      openDetails(LISTED.id);

      await screen.findByRole('heading', { level: 1 });
      expect(
        screen.queryByRole('heading', { level: 2, name: COPY.details.descriptionHeading }),
      ).not.toBeInTheDocument();
    });

    it('draws the hot badge and, for a closed vacancy, the closed badge and a muted title', async () => {
      answerDetail({ ...LISTED, isHot: true, isClosed: true });

      openDetails(LISTED.id);

      expect(await screen.findByText(COPY.card.hot)).toBeVisible();
      expect(screen.getByText(COPY.card.closed)).toBeVisible();
      expect(heading()).toHaveClass('text-muted');
    });

    it('draws no badge for an ordinary vacancy', async () => {
      answerDetail({ ...LISTED, isHot: false, isClosed: false });

      openDetails(LISTED.id);

      await screen.findByRole('heading', { level: 1 });
      expect(screen.queryByText(COPY.card.hot)).not.toBeInTheDocument();
      expect(screen.queryByText(COPY.card.closed)).not.toBeInTheDocument();
    });

    it.each([
      [false, COPY.favorites.save],
      [true, COPY.favorites.saved],
    ])('shows the save toggle for isFavorite=%s as "%s"', async (isFavorite, text) => {
      answerDetail({ ...LISTED, isFavorite });

      openDetails(LISTED.id);

      expect(await screen.findByRole('button', { name: text })).toBeVisible();
    });
  });

  describe('the way back', () => {
    it('returns to the list URL it came from', async () => {
      const queryClient = createQueryClient();
      seedListPage(queryClient, 2, [LISTED]);
      const { router } = renderWithProviders(<VacancyDetailsPage />, {
        url: '/?q=react&page=2',
        routePath: ROUTES.VACANCY,
        queryClient,
      });

      await act(() => router.navigate(vacancyPath(LISTED.id), { state: FROM_LIST_STATE }));
      await userEvent.click(await screen.findByRole('link', { name: COPY.nav.backToList }));

      await waitFor(() => expect(window.location.search).toBe('?q=react&page=2'));
      expect(window.location.pathname).toBe('/');
    });
  });

  describe('the save button', () => {
    const FAVORITE_URL = buildApiUrl('/favorites/:id').href;

    it('works at once on the list copy, and keeps the vacancy when saved while the answer is on its way', async () => {
      const queryClient = createQueryClient();
      seedListPage(queryClient, 1, [LISTED]);
      const { release } = holdDetailAnswer({ ...LISTED, isFavorite: true });
      server.use(
        http.post(FAVORITE_URL, ({ params }) => {
          mockFavorites.add(Number(params.id));

          return new HttpResponse(null, { status: HTTP_STATUS.NO_CONTENT });
        }),
      );

      openDetails(LISTED.id, queryClient);
      const toggle = screen.getByRole('button', { name: COPY.favorites.save });

      expect(toggle).not.toHaveAttribute('aria-disabled');
      await userEvent.click(toggle);

      expect(await screen.findByRole('button', { name: COPY.favorites.saved })).toBeInTheDocument();
      expect(heading()).toHaveTextContent(LISTED.title);
      expect(screen.queryByRole('button', { name: COPY.list.retry })).not.toBeInTheDocument();

      release();

      await waitFor(() =>
        expect(screen.getByRole('button', { name: COPY.favorites.saved })).toBeInTheDocument(),
      );
      expect(heading()).toHaveTextContent(LISTED.title);
    });

    it('saves on click, then reads "Збережено" and updates the cached list page', async () => {
      const queryClient = createQueryClient();
      const verbs: string[] = [];

      server.use(
        http.post(FAVORITE_URL, ({ request, params }) => {
          verbs.push(request.method);
          mockFavorites.add(Number(params.id));

          return new HttpResponse(null, { status: HTTP_STATUS.NO_CONTENT });
        }),
      );
      seedListPage(queryClient, 1, [LISTED]);
      openDetails(LISTED.id, queryClient);

      const toggle = await screen.findByRole('button', { name: COPY.favorites.save });

      await userEvent.click(toggle);

      expect(await screen.findByRole('button', { name: COPY.favorites.saved })).toBeInTheDocument();
      expect(verbs).toEqual(['POST']);
      expect(queryClient.getQueryData(vacancyQueries.list({ page: 1 }).queryKey)).toMatchObject({
        items: [{ id: LISTED.id, isFavorite: true }],
      });
    });

    it('opened while a save is held, already reads "Збережено", also after the old GET answer', async () => {
      const queryClient = createQueryClient();
      seedListPage(queryClient, 1, [LISTED]);
      let release: () => void = () => undefined;
      const gate = new Promise<void>((resolve) => {
        release = resolve;
      });
      server.use(
        http.post(FAVORITE_URL, async ({ params }) => {
          await gate;
          mockFavorites.add(Number(params.id));

          return new HttpResponse(null, { status: HTTP_STATUS.NO_CONTENT });
        }),
      );
      const { router } = openDetails(LISTED.id, queryClient);

      await userEvent.click(screen.getByRole('button', { name: COPY.favorites.save }));
      await act(() => router.navigate('/'));
      expect(screen.queryByRole('button', { name: COPY.favorites.saved })).not.toBeInTheDocument();
      await act(() => router.navigate(vacancyPath(LISTED.id)));

      expect(screen.getByRole('button', { name: COPY.favorites.saved })).toBeInTheDocument();
      await waitFor(() => expect(queryClient.isFetching()).toBe(0));
      expect(screen.getByRole('button', { name: COPY.favorites.saved })).toBeInTheDocument();

      release();

      await waitFor(() => expect(queryClient.isMutating()).toBe(0));
      expect(screen.getByRole('button', { name: COPY.favorites.saved })).toBeInTheDocument();
    });

    it('returns to "Зберегти" and toasts when the request fails', async () => {
      server.use(
        http.post(FAVORITE_URL, () => new HttpResponse(null, { status: HTTP_STATUS.SERVER_ERROR })),
      );
      openDetails(LISTED.id);

      const toggle = await screen.findByRole('button', { name: COPY.favorites.save });

      await userEvent.click(toggle);

      expect(await screen.findByText(COPY.favorites.saveFailed)).toBeInTheDocument();
      await waitFor(() => expect(toggle).toHaveTextContent(COPY.favorites.save));
      expect(toggle).not.toHaveAttribute('aria-disabled');
    });
  });
});
