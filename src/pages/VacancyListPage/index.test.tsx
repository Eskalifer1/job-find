import { QueryClient } from '@tanstack/react-query';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw/http';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildApiUrl } from '@/api/client/buildApiUrl';
import { HTTP_STATUS } from '@/api/client/httpStatus';
import { vacancyKeys } from '@/api/vacancies/vacancyKeys';
import type { Vacancy, VacancyPage } from '@/api/vacancies/vacancySchema';
import { createVacancyFixtures } from '@/mocks/fixtures/vacancies';
import { mockFavorites } from '@/mocks/mockFavorites';
import { server } from '@/mocks/server';
import { COPY } from '@/shared/copy';
import { renderWithProviders } from '@/test/renderWithProviders';

import { VacancyListPage } from '.';

const NOW = new Date('2026-12-12T12:00:00Z');
const PAGE_SIZE = 10;
const VACANCIES_URL = buildApiUrl('/vacancies').href;
const CITIES_URL = buildApiUrl('/cities').href;

function newestFirst(first: { publishedAt: string; id: number }, second: typeof first): number {
  return Date.parse(second.publishedAt) - Date.parse(first.publishedAt) || second.id - first.id;
}

function locationOf(): string {
  return window.location.pathname + window.location.search;
}

function matchingVacancies(isMatch: (vacancy: Vacancy) => boolean): Vacancy[] {
  return createVacancyFixtures(NOW).filter(isMatch).sort(newestFirst);
}

function shownTitles(): (string | null)[] {
  return screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent);
}

function titlesOf(vacancies: Vacancy[], page = 1): string[] {
  return vacancies.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((vacancy) => vacancy.title);
}

const searchBox = () => screen.getByRole('searchbox', { name: 'Посада або компанія' });
const citySelect = () => screen.getByRole('combobox', { name: 'Місто' });
const salaryBox = () => screen.getByRole('textbox', { name: 'Зарплата від' });
const remoteBox = () => screen.getByRole('checkbox', { name: 'Віддалено' });
const submitButton = () => screen.getByRole('button', { name: 'Знайти' });
const heading = () => screen.getByRole('heading', { level: 1 });
const RESET = { name: 'Скинути фільтри' };
// The reset link sits in the heading's row; the empty block has its own, further down.
const headingResetLink = () => {
  const row = heading().parentElement;

  if (!row) {
    throw new Error('The heading has no row');
  }

  return within(row).queryByRole('link', RESET);
};

const pagination = () => screen.getByRole('navigation', { name: 'Пагінація' });
const queryPagination = () => screen.queryByRole('navigation', { name: 'Пагінація' });
const pageLink = (page: number) =>
  within(pagination()).getByRole('link', { name: `Сторінка ${page}` });
const previousArrow = () => within(pagination()).getByRole('link', { name: 'Попередня сторінка' });
const nextArrow = () => within(pagination()).getByRole('link', { name: 'Наступна сторінка' });
const FIRST_PAGE_LINK = { name: 'Перейти на першу сторінку' };
const busyRegion = (container: HTMLElement) => container.querySelector('[aria-busy]');
// The list's own status region, which follows its busy region; the filter form has one too.
const listStatus = (container: HTMLElement) => busyRegion(container)?.nextElementSibling;

/** Lets every request through to the real handlers, and returns their query strings as asked. */
function recordRequests(): string[] {
  const requested: string[] = [];

  server.use(
    http.get(VACANCIES_URL, ({ request }) => {
      requested.push(new URL(request.url).search);
    }),
  );

  return requested;
}

/** Holds the answer for one page number until `release` is called; other pages answer as usual. */
function holdPage(page: string | null): { release: () => void } {
  let release: () => void = () => undefined;
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });

  server.use(
    http.get(VACANCIES_URL, async ({ request }) => {
      if (new URL(request.url).searchParams.get('page') === page) {
        await released;
      }
    }),
  );

  return { release };
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 100));

describe('VacancyListPage', () => {
  beforeEach(() => {
    vi.setSystemTime(NOW);
  });

  it('sets the document title', () => {
    renderWithProviders(<VacancyListPage />);

    expect(document.title).toBe('Вакансії');
  });

  it('shows the first page in the API order under the result count', async () => {
    const fixtures = createVacancyFixtures(NOW).sort(newestFirst);

    renderWithProviders(<VacancyListPage />);

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: `Знайдено ${fixtures.length} вакансій`,
      }),
    ).toBeInTheDocument();
    expect(document.title).toBe(COPY.list.count(fixtures.length));
    const titles = screen
      .getAllByRole('heading', { level: 2 })
      .map((heading) => heading.textContent);

    expect(titles).toEqual(fixtures.slice(0, PAGE_SIZE).map((vacancy) => vacancy.title));
  });

  it('shows skeleton cards and a busy region before the data lands', async () => {
    const { container } = renderWithProviders(<VacancyListPage />);

    const region = container.querySelector('[aria-busy]');

    expect(screen.getByRole('heading', { level: 1, name: 'Вакансії' })).toBeInTheDocument();
    expect(region).toHaveAttribute('aria-busy', 'true');
    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument();

    await screen.findAllByRole('heading', { level: 2 });

    expect(region).toHaveAttribute('aria-busy', 'false');
  });

  it('shows the empty state with a way back to the unfiltered list', async () => {
    const empty: VacancyPage = { items: [], total: 0, page: 1, pages: 0 };
    server.use(http.get(VACANCIES_URL, () => HttpResponse.json(empty)));

    renderWithProviders(<VacancyListPage />, { url: '/?q=nothing' });

    expect(await screen.findByText('Нічого не знайдено')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: COPY.list.count(0) })).toBeInTheDocument();
    expect(document.title).toBe(COPY.list.count(0));
    expect(screen.getByText('Спробуйте змінити запит або скинути фільтри.')).toBeInTheDocument();
    // One in the heading row, one under the list.
    for (const link of screen.getAllByRole('link', RESET)) {
      expect(link).toHaveAttribute('href', '/');
    }
    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument();
  });

  it('shows the error state, and retrying shows the list', async () => {
    server.use(
      http.get(VACANCIES_URL, () => new HttpResponse(null, { status: HTTP_STATUS.SERVER_ERROR }), {
        once: true,
      }),
    );
    renderWithProviders(<VacancyListPage />);

    const retry = await screen.findByRole('button', { name: 'Спробувати ще раз' });

    expect(screen.getByText(/Не вдалося завантажити вакансії/)).toBeInTheDocument();

    await userEvent.setup().click(retry);

    expect(await screen.findAllByRole('heading', { level: 2 })).toHaveLength(PAGE_SIZE);
    expect(screen.queryByRole('button', { name: 'Спробувати ще раз' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
  });

  it('distinguishes the retry buttons when both requests fail', async () => {
    server.use(
      http.get(CITIES_URL, () => new HttpResponse(null, { status: HTTP_STATUS.SERVER_ERROR })),
      http.get(VACANCIES_URL, () => new HttpResponse(null, { status: HTTP_STATUS.SERVER_ERROR })),
    );
    renderWithProviders(<VacancyListPage />);

    for (const description of [COPY.filters.citiesError, COPY.list.errorMessage]) {
      expect(
        await screen.findByRole('button', { name: COPY.list.retry, description }),
      ).toBeVisible();
    }
  });

  it('keeps the cards when a background refetch fails', async () => {
    const { queryClient } = renderWithProviders(<VacancyListPage />);

    await screen.findAllByRole('heading', { level: 2 });
    server.use(
      http.get(VACANCIES_URL, () => new HttpResponse(null, { status: HTTP_STATUS.SERVER_ERROR })),
    );
    await queryClient.refetchQueries();

    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(PAGE_SIZE);
    expect(screen.queryByRole('button', { name: 'Спробувати ще раз' })).not.toBeInTheDocument();
  });

  it('puts a favorite heart, named for its vacancy, on each card', async () => {
    renderWithProviders(<VacancyListPage />);

    const saved = await screen.findByRole('button', {
      name: 'Зберегти вакансію «Frontend-розробник (Vue)»',
    });
    const unsaved = screen.getByRole('button', {
      name: 'Зберегти вакансію «Senior React Developer»',
    });

    expect(saved).toHaveAttribute('aria-pressed', 'true');
    expect(unsaved).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getAllByRole('button', { name: /^Зберегти вакансію/ })).toHaveLength(PAGE_SIZE);
  });

  it('draws the first letter of a company without a logo', async () => {
    renderWithProviders(<VacancyListPage />);

    const card = (await screen.findByRole('heading', { name: 'Бухгалтер' })).closest('article');

    expect(card).not.toBeNull();
    if (card) {
      expect(within(card).getByText('С')).toBeInTheDocument();
      expect(within(card).queryByText(/грн/)).not.toBeInTheDocument();
    }
  });

  it('links each card to its details and prefetches them on hover', async () => {
    const { queryClient } = renderWithProviders(<VacancyListPage />);
    const link = await screen.findByRole('link', { name: 'Senior React Developer' });

    expect(link).toHaveAttribute('href', '/vacancies/1');

    await userEvent.setup().hover(link);

    await waitFor(() => expect(queryClient.getQueryData(vacancyKeys.detail(1))).toBeDefined());
  });
  describe('the URL', () => {
    it('ignores invalid values without rewriting the URL, and shows the first page', async () => {
      const everything = matchingVacancies(() => true);
      const requested: string[] = [];

      server.use(
        http.get(VACANCIES_URL, ({ request }) => {
          requested.push(new URL(request.url).search);

          return HttpResponse.json({
            items: everything.slice(0, PAGE_SIZE),
            total: PAGE_SIZE,
            page: 1,
            pages: 1,
          });
        }),
      );
      renderWithProviders(<VacancyListPage />, {
        url: '/?page=abc&city=999&remote=maybe&salaryFrom=-1&q=%20',
      });

      await screen.findAllByRole('heading', { level: 2 });
      await waitFor(() => expect(citySelect()).toHaveValue(''));

      // The unknown city is asked for once, before the cities can say so; the list that stays is without it.
      expect(requested.at(-1)).toBe('');
      expect(locationOf()).toBe('/?page=abc&city=999&remote=maybe&salaryFrom=-1&q=%20');
      expect(shownTitles()).toEqual(titlesOf(everything));
    });

    describe('a city in the URL', () => {
      const retryButtons = () => screen.queryAllByRole('button', { name: COPY.list.retry });

      it('asks for the cities and the list together, with one list request', async () => {
        const inKyiv = matchingVacancies((vacancy) => vacancy.city?.id === 1);
        const asked: string[] = [];

        server.use(
          http.get(CITIES_URL, () => {
            asked.push('cities');
          }),
          http.get(VACANCIES_URL, ({ request }) => {
            asked.push(`vacancies${new URL(request.url).search}`);
          }),
        );
        renderWithProviders(<VacancyListPage />, { url: '/?city=1' });

        await screen.findAllByRole('heading', { level: 2 });
        await settle();

        expect(shownTitles()).toEqual(titlesOf(inKyiv));
        expect(asked).toContain('cities');
        expect(asked.filter((url) => url.startsWith('vacancies'))).toEqual(['vacancies?city=1']);
        // Both were out before either answered.
        expect(asked.slice(0, 2).sort()).toEqual(['cities', 'vacancies?city=1']);
      });

      it('shows the list while the cities never answer', async () => {
        const inKyiv = matchingVacancies((vacancy) => vacancy.city?.id === 1);

        server.use(http.get(CITIES_URL, () => new Promise<never>(() => {})));
        renderWithProviders(<VacancyListPage />, { url: '/?city=1' });

        await screen.findAllByRole('heading', { level: 2 });

        expect(shownTitles()).toEqual(titlesOf(inKyiv));
      });

      it('keeps the skeletons, never the error block, for a city the API refuses, until the cities land', async () => {
        const everything = matchingVacancies(() => true);
        let hasCitiesRequestArrived = false;
        let releaseCities: () => void = () => undefined;
        let hasRefusal = false;
        let hasShownError = false;

        server.use(
          http.get(CITIES_URL, async () => {
            await new Promise<void>((resolve) => {
              releaseCities = resolve;
              hasCitiesRequestArrived = true;
            });
          }),
          http.get(VACANCIES_URL, ({ request }) => {
            if (new URL(request.url).searchParams.has('city')) {
              hasRefusal = true;

              return new HttpResponse(null, { status: 422 });
            }
          }),
        );
        const { container } = renderWithProviders(<VacancyListPage />, { url: '/?city=999' });
        const observer = new MutationObserver(() => {
          hasShownError ||= retryButtons().length > 0;
        });

        observer.observe(document.body, { childList: true, subtree: true });
        await waitFor(() => expect(hasRefusal).toBe(true));
        await waitFor(() => expect(hasCitiesRequestArrived).toBe(true));
        await settle();

        expect(busyRegion(container)).toHaveAttribute('aria-busy', 'true');
        expect(retryButtons()).toHaveLength(0);

        releaseCities();
        await waitFor(() => expect(shownTitles()).toEqual(titlesOf(everything)));
        observer.disconnect();

        expect(hasShownError).toBe(false);
        expect(locationOf()).toBe('/?city=999');
      });

      it('shows the list’s own error as it is once the cities have failed', async () => {
        server.use(
          http.get(CITIES_URL, () => new HttpResponse(null, { status: HTTP_STATUS.SERVER_ERROR })),
          http.get(VACANCIES_URL, () => new HttpResponse(null, { status: 422 })),
        );
        renderWithProviders(<VacancyListPage />, { url: '/?city=999' });

        expect(await screen.findByText(COPY.list.errorMessage)).toBeInTheDocument();
      });

      it('shows the list that answered, as it is, once the cities have failed', async () => {
        server.use(
          http.get(CITIES_URL, () => new HttpResponse(null, { status: HTTP_STATUS.SERVER_ERROR })),
        );
        renderWithProviders(<VacancyListPage />, { url: '/?city=1' });

        expect(await screen.findAllByRole('heading', { level: 2 })).not.toHaveLength(0);
      });
    });

    it('asks with the city when the cities fail to load', async () => {
      const requested: string[] = [];

      server.use(
        http.get(CITIES_URL, () => new HttpResponse(null, { status: HTTP_STATUS.SERVER_ERROR })),
        http.get(VACANCIES_URL, ({ request }) => {
          requested.push(new URL(request.url).search);

          return HttpResponse.json({ items: [], total: 0, page: 1, pages: 0 });
        }),
      );
      renderWithProviders(<VacancyListPage />, { url: '/?city=999' });
      await screen.findByText('Нічого не знайдено');

      expect(requested).toEqual(['?city=999']);
    });

    it('reads a padded page number as that page', async () => {
      const everything = matchingVacancies(() => true);

      renderWithProviders(<VacancyListPage />, { url: '/?page=0002' });
      await screen.findAllByRole('heading', { level: 2 });

      expect(shownTitles()).toEqual(titlesOf(everything, 2));
    });

    it('keeps a city the cities list holds and selects it', async () => {
      const inKyiv = matchingVacancies((vacancy) => vacancy.city?.id === 1);

      renderWithProviders(<VacancyListPage />, { url: '/?city=1' });

      expect(await screen.findByRole('option', { name: 'Київ' })).toBeInTheDocument();
      await screen.findAllByRole('heading', { level: 2 });

      expect(citySelect()).toHaveValue('1');
      expect(locationOf()).toBe('/?city=1');
      expect(shownTitles()).toEqual(titlesOf(inKyiv));
    });
  });

  describe('the filter form', () => {
    it.each([
      ['pending', () => http.get(CITIES_URL, () => new Promise<Response>(() => undefined))],
      [
        'failed',
        () =>
          http.get(CITIES_URL, () => new HttpResponse(null, { status: HTTP_STATUS.SERVER_ERROR })),
      ],
    ])(
      'lets the User clear the URL’s city while the cities request is %s',
      async (_name, handler) => {
        const user = userEvent.setup();

        server.use(handler());
        renderWithProviders(<VacancyListPage />, { url: '/?city=1' });

        expect(citySelect()).toHaveValue('1');
        expect(screen.getByRole('option', { name: 'Обране місто' })).toBeInTheDocument();

        await user.selectOptions(citySelect(), 'Усі міста');

        await waitFor(() => expect(locationOf()).toBe('/'));
        expect(citySelect()).toHaveValue('');
      },
    );

    describe('when the cities fail to load', () => {
      it('says so under the form and keeps the select usable', async () => {
        server.use(
          http.get(CITIES_URL, () => new HttpResponse(null, { status: HTTP_STATUS.SERVER_ERROR })),
        );
        renderWithProviders(<VacancyListPage />, { url: '/?city=1' });

        const message = await screen.findByText('Не вдалося завантажити міста.');

        expect(
          screen.getByRole('form', { name: 'Пошук вакансій' }).compareDocumentPosition(message),
        ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
        expect(citySelect()).toHaveValue('1');
        expect(screen.getByRole('option', { name: 'Усі міста' })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: 'Обране місто' })).toBeInTheDocument();
      });

      it('retries and announces the cities while keeping focus and the selected filter', async () => {
        const user = userEvent.setup();
        let release: () => void = () => undefined;
        const held = new Promise<void>((resolve) => {
          release = resolve;
        });

        server.use(
          http.get(CITIES_URL, () => new HttpResponse(null, { status: HTTP_STATUS.SERVER_ERROR }), {
            once: true,
          }),
          http.get(CITIES_URL, async () => {
            await held;
          }),
        );
        renderWithProviders(<VacancyListPage />, { url: '/?city=1' });
        const error = await screen.findByText('Не вдалося завантажити міста.');
        const status = error.closest('[role="status"]');
        await screen.findAllByRole('heading', { level: 2 });

        const retry = screen.getByRole('button', { name: 'Спробувати ще раз' });
        retry.focus();
        await user.keyboard('{Enter}');

        await waitFor(() => expect(status).toHaveTextContent('Завантаження міст'));
        expect(citySelect()).toHaveFocus();
        release();
        expect(await screen.findByRole('option', { name: 'Київ' })).toBeInTheDocument();
        expect(status).toHaveTextContent('Міста завантажено');
        expect(citySelect()).toHaveFocus();
        expect(citySelect()).toHaveValue('1');
        expect(locationOf()).toBe('/?city=1');
      });

      it('says nothing while the cities load or once they have', async () => {
        renderWithProviders(<VacancyListPage />);

        expect(screen.queryByText('Не вдалося завантажити міста.')).not.toBeInTheDocument();

        await screen.findByRole('option', { name: 'Київ' });

        expect(screen.queryByText('Не вдалося завантажити міста.')).not.toBeInTheDocument();
      });
    });

    it('searches after a pause: one request, the page dropped, the list filtered', async () => {
      const user = userEvent.setup();
      const matches = matchingVacancies((vacancy) =>
        `${vacancy.title} ${vacancy.company.name}`.toLowerCase().includes('manager'),
      );
      const requested: string[] = [];

      server.use(
        http.get(VACANCIES_URL, ({ request }) => {
          const { search, searchParams } = new URL(request.url);
          // Every asked page is the last one: in range, and with no next page to prefetch.
          const page = Number(searchParams.get('page') ?? 1);

          requested.push(search);

          return HttpResponse.json({
            items: matches.slice(0, PAGE_SIZE),
            total: matches.length,
            page,
            pages: page,
          });
        }),
      );
      renderWithProviders(<VacancyListPage />, { url: '/?page=2' });
      await screen.findAllByRole('heading', { level: 2 });
      requested.length = 0;

      // One input event, so a slow machine cannot outlast the pause between keystrokes.
      await user.click(searchBox());
      await user.paste('manager');

      expect(searchBox()).toHaveValue('manager');
      expect(locationOf()).toBe('/?page=2');
      expect(requested).toEqual([]);

      await waitFor(() => expect(locationOf()).toBe('/?q=manager'));
      await waitFor(() => expect(requested.at(-1)).toBe('?q=manager'), { timeout: 3000 });

      expect(
        await screen.findByRole('heading', { level: 1, name: COPY.list.count(matches.length) }),
      ).toBeInTheDocument();
      expect(shownTitles()).toEqual(titlesOf(matches));
    });

    describe('an apostrophe in the search', () => {
      const queryOf = (search: string): string | null => new URLSearchParams(search).get('q');

      it.each([
        ["'", 'a straight apostrophe'],
        ['ʼ', 'a modifier letter apostrophe'],
        ['`', 'a backtick'],
        ['´', 'an acute accent'],
        ['‘', 'a left single quotation mark'],
      ])(
        'asks the API with ’ for %s (%s), and keeps what was typed in the field and the URL',
        async (typed) => {
          const user = userEvent.setup();

          renderWithProviders(<VacancyListPage />);
          await screen.findAllByRole('heading', { level: 2 });
          const requested = recordRequests();

          await user.click(searchBox());
          await user.paste(`кур${typed}єр`);
          await waitFor(() => expect(requested.map(queryOf)).toEqual(['кур’єр']), {
            timeout: 3000,
          });

          expect(searchBox()).toHaveValue(`кур${typed}єр`);
          expect(queryOf(window.location.search)).toBe(`кур${typed}єр`);
        },
      );

      it('shares one request between a URL spelled with ʼ and one spelled with ’', async () => {
        const requested = recordRequests();
        const queryClient = new QueryClient({
          defaultOptions: { queries: { retry: false, staleTime: Infinity } },
        });
        const first = renderWithProviders(<VacancyListPage />, {
          url: '/?q=кур%27єр',
          queryClient,
        });

        await screen.findByRole('heading', { level: 2, name: 'Кур’єр' });
        first.unmount();
        renderWithProviders(<VacancyListPage />, {
          url: '/?q=кур’єр',
          queryClient,
        });
        await screen.findByRole('heading', { level: 2, name: 'Кур’єр' });

        expect(requested.map(queryOf)).toEqual(['кур’єр']);
      });

      it('adds no history entry when only the apostrophe’s form changes', async () => {
        const user = userEvent.setup();
        const requested = recordRequests();

        renderWithProviders(<VacancyListPage />, { url: '/?q=кур%27єр' });
        await screen.findByRole('heading', { level: 2, name: 'Кур’єр' });
        const entries = window.history.length;

        // One paste over the selection: no empty box in between, which would be a list of its own.
        await user.tripleClick(searchBox());
        await user.paste('кур’єр');
        await waitFor(() => expect(queryOf(window.location.search)).toBe('кур’єр'));
        await settle();

        expect(window.history.length).toBe(entries);
        expect(searchBox()).toHaveValue('кур’єр');
        expect(requested.map(queryOf)).toEqual(['кур’єр']);
      });
    });

    it('applies the salary only on "Знайти", as a plain number', async () => {
      const user = userEvent.setup();

      renderWithProviders(<VacancyListPage />);
      await screen.findByRole('option', { name: 'Київ' });
      await user.selectOptions(citySelect(), 'Київ');
      await user.type(salaryBox(), '75000');

      expect(salaryBox()).toHaveValue('75000');
      await waitFor(() => expect(locationOf()).toBe('/?city=1'));

      await user.click(submitButton());

      await waitFor(() => expect(locationOf()).toBe('/?city=1&salaryFrom=75000'));

      const matches = matchingVacancies(
        (vacancy) =>
          vacancy.city?.id === 1 && (vacancy.salary?.to ?? vacancy.salary?.from ?? 0) >= 75000,
      );

      expect(
        await screen.findByRole('heading', { level: 1, name: COPY.list.count(matches.length) }),
      ).toBeInTheDocument();
    });

    it('filters by remote as soon as it is ticked', async () => {
      const user = userEvent.setup();
      const remoteOnly = matchingVacancies((vacancy) => vacancy.remote);

      renderWithProviders(<VacancyListPage />, { url: '/?page=2' });
      await screen.findAllByRole('heading', { level: 2 });
      await user.click(remoteBox());

      await waitFor(() => expect(locationOf()).toBe('/?remote=1'));

      expect(
        await screen.findByRole('heading', { level: 1, name: COPY.list.count(remoteOnly.length) }),
      ).toBeInTheDocument();
    });

    describe('while a new list loads', () => {
      it('replaces the old cards with skeletons at once, with the plain title, no pagination and a busy region', async () => {
        const user = userEvent.setup();
        const { release } = holdPage(null);
        const { container } = renderWithProviders(<VacancyListPage />, { url: '/?page=2' });

        await screen.findAllByRole('heading', { level: 2 });
        expect(pagination()).toBeInTheDocument();
        await user.type(searchBox(), 'nothing');
        await user.click(submitButton());

        await waitFor(() => expect(busyRegion(container)).toHaveAttribute('aria-busy', 'true'));
        expect(screen.queryAllByRole('article')).toHaveLength(0);
        expect(busyRegion(container)?.querySelectorAll('li').length).toBeGreaterThan(0);
        expect(heading()).toHaveTextContent(COPY.list.title);
        expect(document.title).toBe(COPY.list.title);
        expect(queryPagination()).not.toBeInTheDocument();
        expect(listStatus(container)).toHaveTextContent(COPY.list.loading);

        release();

        expect(await screen.findByText('Нічого не знайдено')).toBeInTheDocument();
        expect(busyRegion(container)).toHaveAttribute('aria-busy', 'false');
      });

      it('shows a list that is cached at once', async () => {
        const user = userEvent.setup();
        const { container, router } = renderWithProviders(<VacancyListPage />);

        await screen.findAllByRole('heading', { level: 2 });
        const titlesBefore = shownTitles();
        await user.click(remoteBox());
        await waitFor(() => expect(locationOf()).toBe('/?remote=1'));
        await waitFor(() => expect(shownTitles()).not.toEqual(titlesBefore));

        let hasShownSkeleton = false;
        const observer = new MutationObserver(() => {
          hasShownSkeleton ||= busyRegion(container)?.getAttribute('aria-busy') === 'true';
        });

        observer.observe(container, { subtree: true, attributes: true, childList: true });
        await router.navigate(-1);
        await waitFor(() => expect(shownTitles()).toEqual(titlesBefore));
        observer.disconnect();

        expect(hasShownSkeleton).toBe(false);
      });
    });

    describe('the reset link', () => {
      it('sits right of the heading, in its row', async () => {
        renderWithProviders(<VacancyListPage />, { url: '/?q=react' });

        const link = headingResetLink();

        expect(link).toHaveAttribute('href', '/');
        expect(heading().parentElement).toHaveClass('flex', 'justify-between');
        expect(heading().compareDocumentPosition(link as Node)).toBe(
          Node.DOCUMENT_POSITION_FOLLOWING,
        );
        expect(screen.getByRole('form', { name: 'Пошук вакансій' })).not.toContainElement(link);
        await screen.findAllByRole('heading', { level: 2 });
      });

      it('is hidden when the URL holds no filter', async () => {
        renderWithProviders(<VacancyListPage />);

        await screen.findAllByRole('heading', { level: 2 });

        expect(headingResetLink()).not.toBeInTheDocument();
      });

      it.each(['q=%20', 'salaryFrom=-1', 'remote=maybe', 'page=2'])(
        'is hidden for %s, which is no filter',
        async (query) => {
          renderWithProviders(<VacancyListPage />, { url: `/?${query}` });

          await screen.findAllByRole('heading', { level: 2 });

          expect(headingResetLink()).not.toBeInTheDocument();
        },
      );

      it('is hidden for a city the loaded cities lack', async () => {
        renderWithProviders(<VacancyListPage />, { url: '/?city=999' });

        await screen.findAllByRole('heading', { level: 2 });
        await waitFor(() => expect(headingResetLink()).not.toBeInTheDocument());
      });

      it.each(['q=a', 'city=1', 'salaryFrom=0', 'remote=1'])('is shown for %s', async (query) => {
        renderWithProviders(<VacancyListPage />, { url: `/?${query}` });

        expect(headingResetLink()).toHaveAttribute('href', '/');
        await screen.findAllByRole('heading', { level: 2 });
      });

      it('clears the URL and every field, and moves focus to the heading', async () => {
        const user = userEvent.setup();

        renderWithProviders(<VacancyListPage />, {
          url: '/?q=a&city=1&salaryFrom=5000&remote=1',
        });
        await screen.findAllByRole('heading', { level: 2 });
        await user.type(salaryBox(), '1');
        const link = headingResetLink();

        if (!link) {
          throw new Error('The heading row has no reset link');
        }

        await user.click(link);

        await waitFor(() => expect(locationOf()).toBe('/'));
        expect(searchBox()).toHaveValue('');
        expect(citySelect()).toHaveValue('');
        expect(salaryBox()).toHaveValue('');
        expect(remoteBox()).not.toBeChecked();
        expect(headingResetLink()).not.toBeInTheDocument();
        expect(heading()).toHaveFocus();
        expect(heading()).toHaveAttribute('tabindex', '-1');
        expect(await screen.findAllByRole('heading', { level: 2 })).toHaveLength(PAGE_SIZE);
      });

      it('empties a salary typed but not applied, when the URL holds none', async () => {
        const user = userEvent.setup();

        renderWithProviders(<VacancyListPage />, { url: '/?city=1' });
        await screen.findAllByRole('heading', { level: 2 });
        await user.type(salaryBox(), '5000');
        const link = headingResetLink();

        if (!link) {
          throw new Error('The heading row has no reset link');
        }

        await user.click(link);

        await waitFor(() => expect(locationOf()).toBe('/'));
        expect(salaryBox()).toHaveValue('');
      });

      it('restores the URL it left on Back, even from a search still waiting on its pause', async () => {
        const user = userEvent.setup();

        renderWithProviders(<VacancyListPage />, { url: '/?city=1&q=abc' });
        await user.type(searchBox(), 'd');
        const link = headingResetLink();

        if (!link) {
          throw new Error('The heading row has no reset link');
        }

        await user.click(link);
        await new Promise((resolve) => setTimeout(resolve, 500));

        expect(locationOf()).toBe('/');

        window.history.back();

        await waitFor(() => expect(locationOf()).toBe('/?city=1&q=abc'));
        expect(searchBox()).toHaveValue('abc');
      });

      it('is not undone by a search write still waiting on its pause', async () => {
        const user = userEvent.setup();

        renderWithProviders(<VacancyListPage />, { url: '/?city=1' });
        await user.type(searchBox(), 'react');
        const link = headingResetLink();

        if (!link) {
          throw new Error('The heading row has no reset link');
        }

        await user.click(link);
        await new Promise((resolve) => setTimeout(resolve, 500));

        expect(locationOf()).toBe('/');
        expect(searchBox()).toHaveValue('');
      });
    });

    it('keeps focus in the search box after the ×', async () => {
      const user = userEvent.setup();

      renderWithProviders(<VacancyListPage />, { url: '/?q=react' });
      await user.click(screen.getByRole('button', { name: 'Очистити пошук' }));

      expect(searchBox()).toHaveFocus();
    });

    it('empties an unapplied salary from the empty state’s reset, when the URL holds none', async () => {
      const user = userEvent.setup();

      renderWithProviders(<VacancyListPage />, { url: '/?q=zzzz' });
      await screen.findByText('Нічого не знайдено');
      await user.type(salaryBox(), '5000');
      const [, resetUnderList] = screen.getAllByRole('link', RESET);

      if (!resetUnderList) {
        throw new Error('The empty state has no reset link');
      }

      await user.click(resetUnderList);

      expect(salaryBox()).toHaveValue('');
      expect(heading()).toHaveFocus();
    });

    it('resets the list and the form from the empty state', async () => {
      const user = userEvent.setup();

      renderWithProviders(<VacancyListPage />, { url: '/?q=zzzz&salaryFrom=5000&remote=1' });
      await screen.findByText('Нічого не знайдено');
      const [, resetUnderList] = screen.getAllByRole('link', RESET);

      if (!resetUnderList) {
        throw new Error('The empty state has no reset link');
      }

      await user.click(resetUnderList);

      expect(locationOf()).toBe('/');
      expect(searchBox()).toHaveValue('');
      expect(heading()).toHaveFocus();
      expect(await screen.findAllByRole('heading', { level: 2 })).toHaveLength(PAGE_SIZE);
    });
  });

  describe('pagination', () => {
    const everything = () => matchingVacancies(() => true);

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('links the pages below the list, keeping the filters and dropping page 1', async () => {
      renderWithProviders(<VacancyListPage />, { url: '/?salaryFrom=0&utm=a&page=2' });
      await screen.findAllByRole('heading', { level: 2 });

      expect(pageLink(1)).toHaveAttribute('href', '/?salaryFrom=0&utm=a');
      expect(pageLink(3)).toHaveAttribute('href', '/?salaryFrom=0&utm=a&page=3');
      expect(previousArrow()).toHaveAttribute('href', '/?salaryFrom=0&utm=a');
      expect(nextArrow()).toHaveAttribute('href', '/?salaryFrom=0&utm=a&page=3');
      expect(pageLink(2)).toHaveAttribute('aria-current', 'page');
      expect(pageLink(3)).not.toHaveAttribute('aria-current');
      expect(screen.getAllByRole('list')[0]?.compareDocumentPosition(pagination())).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      );
    });

    it.each([
      ['/', 'previous', 'next'],
      ['/?page=4', 'next', 'previous'],
    ])('at %s disables the %s arrow, which keeps its name', async (url, edge) => {
      const user = userEvent.setup();

      renderWithProviders(<VacancyListPage />, { url });
      await screen.findAllByRole('heading', { level: 2 });
      const [disabled, enabled] =
        edge === 'previous' ? [previousArrow(), nextArrow()] : [nextArrow(), previousArrow()];
      const length = window.history.length;

      expect(disabled).toHaveAttribute('aria-disabled', 'true');
      expect(disabled).not.toHaveAttribute('href');
      expect(enabled).not.toHaveAttribute('aria-disabled');

      await user.click(disabled);

      expect(locationOf()).toBe(url);
      expect(window.history.length).toBe(length);
      expect(heading()).not.toHaveFocus();
    });

    it.each([
      ['one page', '/?q=Senior%20React%20Developer', 'Senior React Developer'],
      ['no matches', '/?q=zzzz', 'Нічого не знайдено'],
    ])('is hidden for %s', async (_name, url, text) => {
      renderWithProviders(<VacancyListPage />, { url });
      await screen.findByText(text);

      expect(queryPagination()).not.toBeInTheDocument();
    });

    it('is hidden while the list loads first and when it fails', async () => {
      server.use(
        http.get(VACANCIES_URL, () => new HttpResponse(null, { status: HTTP_STATUS.SERVER_ERROR })),
      );
      renderWithProviders(<VacancyListPage />);

      expect(queryPagination()).not.toBeInTheDocument();

      await screen.findByRole('button', { name: 'Спробувати ще раз' });

      expect(queryPagination()).not.toBeInTheDocument();
    });

    it('goes to a page: one history entry, focus at once, skeletons until it lands', async () => {
      const user = userEvent.setup();
      const { release } = holdPage('3');
      const requested = recordRequests();
      const { container } = renderWithProviders(<VacancyListPage />);

      await screen.findAllByRole('heading', { level: 2 });
      const focus = vi.spyOn(heading(), 'focus');
      const length = window.history.length;

      await user.click(pageLink(3));

      expect(locationOf()).toBe('/?page=3');
      expect(window.history.length).toBe(length + 1);
      expect(heading()).toHaveFocus();
      expect(focus).toHaveBeenCalledWith({ preventScroll: true });
      expect(busyRegion(container)).toHaveAttribute('aria-busy', 'true');
      expect(screen.queryAllByRole('article')).toHaveLength(0);
      expect(queryPagination()).not.toBeInTheDocument();
      await settle();
      expect(requested).not.toContain('?page=4');

      release();

      await waitFor(() => expect(shownTitles()).toEqual(titlesOf(everything(), 3)));
      expect(pageLink(3)).toHaveAttribute('aria-current', 'page');
      expect(busyRegion(container)).toHaveAttribute('aria-busy', 'false');
    });

    it('draws no pagination while a page past the last loads', async () => {
      const { release } = holdPage('99');
      const { router } = renderWithProviders(<VacancyListPage />, { url: '/?page=4' });

      await screen.findAllByRole('heading', { level: 2 });
      await router.navigate('/?page=99');

      expect(await screen.findByText(COPY.list.loading)).toBeInTheDocument();
      expect(queryPagination()).not.toBeInTheDocument();

      release();

      expect(await screen.findByText('Такої сторінки немає')).toBeInTheDocument();
      expect(queryPagination()).not.toBeInTheDocument();
    });

    it('goes back to the page on screen, and a result that lands late does not take it over', async () => {
      const user = userEvent.setup();
      const { release } = holdPage('3');

      const { router } = renderWithProviders(<VacancyListPage />, { url: '/?page=2' });
      await screen.findAllByRole('heading', { level: 2 });
      await user.click(pageLink(3));

      expect(locationOf()).toBe('/?page=3');

      await router.navigate(-1);

      await waitFor(() => expect(shownTitles()).toEqual(titlesOf(everything(), 2)));
      expect(locationOf()).toBe('/?page=2');
      release();
      await settle();

      expect(locationOf()).toBe('/?page=2');
      expect(shownTitles()).toEqual(titlesOf(everything(), 2));
    });

    it.each(['Control', 'Meta', 'Shift'])('does nothing here on a %s click', async (key) => {
      const user = userEvent.setup();

      renderWithProviders(<VacancyListPage />);
      await screen.findAllByRole('heading', { level: 2 });
      const length = window.history.length;

      await user.keyboard(`{${key}>}`);
      await user.click(pageLink(2));
      await user.keyboard(`{/${key}}`);
      await settle();

      expect(locationOf()).toBe('/');
      expect(window.history.length).toBe(length);
      expect(heading()).not.toHaveFocus();
    });

    it('stays on the page on a click of the current page', async () => {
      const user = userEvent.setup();

      renderWithProviders(<VacancyListPage />, { url: '/?page=2' });
      await screen.findAllByRole('heading', { level: 2 });

      await user.click(pageLink(2));
      await settle();

      expect(locationOf()).toBe('/?page=2');
      expect(shownTitles()).toEqual(titlesOf(everything(), 2));
    });

    it.each([
      ['abc', 1, '/'],
      ['0', 1, '/'],
      ['0002', 2, '/?page=2'],
    ])(
      'spells ?page=%s canonically on a click of the current page',
      async (spelled, page, href) => {
        const user = userEvent.setup();

        renderWithProviders(<VacancyListPage />, { url: `/?page=${spelled}` });
        await screen.findAllByRole('heading', { level: 2 });

        expect(pageLink(page)).toHaveAttribute('href', href);

        await user.click(pageLink(page));
        await settle();

        expect(locationOf()).toBe(href);
      },
    );

    it('keeps field, URL and list in agreement for a link clicked inside the search pause', async () => {
      const user = userEvent.setup();
      const requested = recordRequests();

      renderWithProviders(<VacancyListPage />);
      await screen.findAllByRole('heading', { level: 2 });
      await user.click(searchBox());
      await user.paste('manager');
      await user.click(pageLink(2));
      await new Promise((resolve) => setTimeout(resolve, 600));

      expect(locationOf()).toBe('/?page=2');
      expect(searchBox()).toHaveValue('');
      expect(shownTitles()).toEqual(titlesOf(everything(), 2));
      expect(requested.filter((search) => search.includes('q='))).toEqual([]);
    });

    describe('the next page', () => {
      it('is prefetched with the same filters, and shows with no loading state', async () => {
        const user = userEvent.setup();
        const requested = recordRequests();
        const { container, queryClient } = renderWithProviders(<VacancyListPage />, {
          url: '/?salaryFrom=0',
        });
        const salaried = matchingVacancies((vacancy) => vacancy.salary !== null);

        await screen.findAllByRole('heading', { level: 2 });
        await waitFor(() =>
          expect(
            queryClient.getQueryData(vacancyKeys.list({ salaryFrom: 0, page: 2 })),
          ).toBeDefined(),
        );
        expect(requested).toEqual(['?salaryFrom=0', '?salaryFrom=0&page=2']);

        await user.click(nextArrow());

        expect(busyRegion(container)).toHaveAttribute('aria-busy', 'false');
        expect(shownTitles()).toEqual(titlesOf(salaried, 2));
        await waitFor(() => expect(requested).toContain('?salaryFrom=0&page=3'));
      });

      it.each(['4', '99'])('is not asked for on page %s', async (page) => {
        const requested = recordRequests();

        renderWithProviders(<VacancyListPage />, { url: `/?page=${page}` });
        await screen.findByRole('heading', {
          level: 1,
          name: COPY.list.count(everything().length),
        });
        await settle();

        expect(requested).toEqual([`?page=${page}`]);
      });

      it('retries like any read when it fails, and is not asked for again on a re-render', async () => {
        const requested: string[] = [];

        server.use(
          http.get(VACANCIES_URL, ({ request }) => {
            const { search, searchParams } = new URL(request.url);

            requested.push(search);

            return searchParams.has('page')
              ? new HttpResponse(null, { status: HTTP_STATUS.SERVER_ERROR })
              : undefined;
          }),
        );
        const queryClient = new QueryClient({
          defaultOptions: { queries: { retry: 2, retryDelay: 0 } },
        });
        const { router } = renderWithProviders(<VacancyListPage />, { queryClient });

        await screen.findAllByRole('heading', { level: 2 });
        await settle();
        await router.navigate('/?utm=a');
        await settle();

        expect(requested).toEqual(['', '?page=2', '?page=2', '?page=2']);
      });
    });

    describe('a page past the last', () => {
      it('says so, keeps the total and links to the first page of the same filters', async () => {
        const remoteOnly = matchingVacancies((vacancy) => vacancy.remote);

        renderWithProviders(<VacancyListPage />, { url: '/?remote=1&page=99' });

        expect(await screen.findByText('Такої сторінки немає')).toBeInTheDocument();
        expect(heading()).toHaveTextContent(COPY.list.count(remoteOnly.length));
        expect(screen.getByRole('link', FIRST_PAGE_LINK)).toHaveAttribute('href', '/?remote=1');
        expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument();
        expect(queryPagination()).not.toBeInTheDocument();
      });

      it('goes to page 1 from the link, with only the loading text while it loads', async () => {
        const user = userEvent.setup();
        const { release } = holdPage(null);

        renderWithProviders(<VacancyListPage />, { url: '/?page=99' });
        const link = await screen.findByRole('link', FIRST_PAGE_LINK);
        const focus = vi.spyOn(heading(), 'focus');

        await user.click(link);

        expect(locationOf()).toBe('/');
        expect(heading()).toHaveFocus();
        expect(focus).toHaveBeenCalledWith({ preventScroll: true });
        expect(screen.queryByText('Такої сторінки немає')).not.toBeInTheDocument();
        expect(screen.getByText('Завантаження вакансій').parentElement).toHaveAttribute(
          'role',
          'status',
        );
        expect(screen.queryByRole('link', FIRST_PAGE_LINK)).not.toBeInTheDocument();
        expect(queryPagination()).not.toBeInTheDocument();

        release();

        await waitFor(() => expect(shownTitles()).toEqual(titlesOf(everything())));
      });
    });
  });
  describe('a request that is replaced', () => {
    it('is aborted, and shows no error', async () => {
      let hasAborted = false;
      let hasArrived = false;

      server.use(
        http.get(VACANCIES_URL, async ({ request }) => {
          if (new URL(request.url).searchParams.get('q') !== 'slow') {
            return;
          }
          request.signal.addEventListener('abort', () => {
            hasAborted = true;
          });
          hasArrived = true;
          await new Promise<never>(() => {});
        }),
      );
      const { router } = renderWithProviders(<VacancyListPage />, { url: '/?q=slow' });
      await waitFor(() => expect(hasArrived).toBe(true));

      await router.navigate('/?remote=1');

      await screen.findAllByRole('heading', { level: 2 });
      await waitFor(() => expect(hasAborted).toBe(true));
      expect(screen.queryByText(COPY.list.errorMessage)).not.toBeInTheDocument();
    });
  });

  describe('the hearts', () => {
    const SENIOR = 'Зберегти вакансію «Senior React Developer»';
    const FAVORITE_URL = buildApiUrl('/favorites/:id').href;

    it('save a vacancy: pressed at once, while the 204 is held, and stays pressed after it', async () => {
      const verbs: string[] = [];
      let isAnswered = false;
      let release: () => void = () => undefined;
      const gate = new Promise<void>((resolve) => {
        release = resolve;
      });

      server.use(
        http.post(FAVORITE_URL, async ({ request, params }) => {
          verbs.push(request.method);
          await gate;
          mockFavorites.add(Number(params.id));
          isAnswered = true;

          return new HttpResponse(null, { status: HTTP_STATUS.NO_CONTENT });
        }),
      );
      renderWithProviders(<VacancyListPage />);

      const heart = await screen.findByRole('button', { name: SENIOR });

      await userEvent.setup().click(heart);

      await waitFor(() => expect(verbs).toEqual(['POST']));
      expect(heart).toHaveAttribute('aria-pressed', 'true');
      expect(heart).not.toHaveAttribute('aria-disabled');
      release();

      await waitFor(() => expect(isAnswered).toBe(true));
      await settle();
      expect(heart).toHaveAttribute('aria-pressed', 'true');
    });

    it('remove a saved vacancy with a DELETE', async () => {
      renderWithProviders(<VacancyListPage />);

      const heart = await screen.findByRole('button', {
        name: 'Зберегти вакансію «Frontend-розробник (Vue)»',
      });

      await userEvent.setup().click(heart);

      await waitFor(() => expect(heart).toHaveAttribute('aria-pressed', 'false'));
      const vue = createVacancyFixtures(NOW).find(
        (vacancy) => vacancy.title === 'Frontend-розробник (Vue)',
      );

      expect(vue && mockFavorites.has(vue.id)).toBe(false);
    });

    it('return to their state and say so in a toast when the request fails', async () => {
      server.use(http.post(FAVORITE_URL, () => HttpResponse.error()));
      renderWithProviders(<VacancyListPage />);

      const heart = await screen.findByRole('button', { name: SENIOR });

      await userEvent.setup().click(heart);

      expect(await screen.findByText(COPY.favorites.saveFailed)).toBeInTheDocument();
      await waitFor(() => expect(heart).toHaveAttribute('aria-pressed', 'false'));
      expect(heart).not.toHaveAttribute('aria-disabled');
    });

    it('ask for the lists again when the write fails with no answer, since the server may have applied it', async () => {
      server.use(http.post(FAVORITE_URL, () => HttpResponse.error()));
      renderWithProviders(<VacancyListPage />);
      const heart = await screen.findByRole('button', { name: SENIOR });
      await settle();
      const requested = recordRequests();

      await userEvent.setup().click(heart);

      expect(await screen.findByText(COPY.favorites.saveFailed)).toBeInTheDocument();
      await waitFor(() => expect(requested).toHaveLength(1));
      expect(heart).not.toHaveAttribute('aria-disabled');
    });

    it('do not ask for the lists again when the server refused the write', async () => {
      server.use(
        http.post(FAVORITE_URL, () => new HttpResponse(null, { status: HTTP_STATUS.SERVER_ERROR })),
      );
      renderWithProviders(<VacancyListPage />);
      const heart = await screen.findByRole('button', { name: SENIOR });
      await settle();
      const requested = recordRequests();

      await userEvent.setup().click(heart);
      expect(await screen.findByText(COPY.favorites.saveFailed)).toBeInTheDocument();
      await settle();

      expect(requested).toHaveLength(0);
    });

    it('moves focus to the results region when the new result replaces the focused heart, and goes on to the empty result action', async () => {
      const user = userEvent.setup();

      const { container } = renderWithProviders(<VacancyListPage />);
      await screen.findAllByRole('heading', { level: 2 });
      const { release } = holdPage(null);
      const results = busyRegion(container)?.parentElement?.parentElement;

      await user.type(searchBox(), 'nothing');
      const focused = screen.getByRole('button', { name: SENIOR });
      focused.focus();
      await waitFor(() => expect(focused).not.toBeInTheDocument());

      expect(results).toHaveFocus();

      release();
      expect(await screen.findByText('Нічого не знайдено')).toBeInTheDocument();
      expect(results).toHaveFocus();
      await user.tab();
      expect(screen.getAllByRole('link', RESET).at(-1)).toHaveFocus();
    });

    it('leaves focus on the background when an unfocused result is removed', async () => {
      const user = userEvent.setup();
      renderWithProviders(<VacancyListPage />);
      const heart = await screen.findByRole('button', { name: SENIOR });
      const { release } = holdPage(null);

      await user.type(searchBox(), 'nothing');
      heart.focus();
      await user.click(document.body);
      expect(document.body).toHaveFocus();
      await waitFor(() => expect(heart).not.toBeInTheDocument());
      release();

      expect(await screen.findByText('Нічого не знайдено')).toBeInTheDocument();
      expect(document.body).toHaveFocus();
    });

    it('save a closed vacancy as any other', async () => {
      const closed = createVacancyFixtures(NOW).find(
        (vacancy) => vacancy.isClosed && !vacancy.isFavorite,
      );

      renderWithProviders(<VacancyListPage />, {
        url: `/?q=${encodeURIComponent(closed?.title ?? '')}`,
      });
      const heart = await screen.findByRole('button', {
        name: `Зберегти вакансію «${closed?.title}»`,
      });

      await userEvent.setup().click(heart);

      await waitFor(() => expect(heart).toHaveAttribute('aria-pressed', 'true'));
    });
  });
});
