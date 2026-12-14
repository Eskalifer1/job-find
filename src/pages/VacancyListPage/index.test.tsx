import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw/http';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { buildApiUrl } from '@/api/client/buildApiUrl';
import { HTTP_STATUS } from '@/api/client/httpStatus';
import { vacancyKeys } from '@/api/vacancies/vacancyKeys';
import type { Vacancy, VacancyPage } from '@/api/vacancies/vacancySchema';
import { createVacancyFixtures } from '@/mocks/fixtures/vacancies';
import { server } from '@/mocks/server';
import { DIMMED } from '@/shared/constants/dimmed';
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
            total: everything.length,
            page: 1,
            pages: 4,
          });
        }),
      );
      renderWithProviders(<VacancyListPage />, {
        url: '/?page=abc&city=999&remote=maybe&salaryFrom=-1&q=%20',
      });

      await screen.findAllByRole('heading', { level: 2 });
      await waitFor(() => expect(citySelect()).toHaveValue(''));

      expect(requested).toEqual(['']);
      expect(locationOf()).toBe('/?page=abc&city=999&remote=maybe&salaryFrom=-1&q=%20');
      expect(shownTitles()).toEqual(titlesOf(everything));
    });

    it('waits for the cities before asking for a URL’s city, in one request', async () => {
      const requested: string[] = [];

      server.use(
        http.get(VACANCIES_URL, ({ request }) => {
          requested.push(new URL(request.url).search);

          return HttpResponse.json({ items: [], total: 0, page: 1, pages: 0 });
        }),
      );
      renderWithProviders(<VacancyListPage />, { url: '/?city=999' });

      expect(screen.getByRole('heading', { level: 1, name: 'Вакансії' })).toBeInTheDocument();
      await screen.findByText('Нічого не знайдено');

      expect(requested).toEqual(['']);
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

      it('retries the cities from a text button, and puts focus on the select', async () => {
        const user = userEvent.setup();

        server.use(
          http.get(CITIES_URL, () => new HttpResponse(null, { status: HTTP_STATUS.SERVER_ERROR }), {
            once: true,
          }),
        );
        renderWithProviders(<VacancyListPage />);
        await screen.findByText('Не вдалося завантажити міста.');
        await screen.findAllByRole('heading', { level: 2 });

        await user.click(screen.getByRole('button', { name: 'Спробувати ще раз' }));

        expect(await screen.findByRole('option', { name: 'Київ' })).toBeInTheDocument();
        expect(screen.queryByText('Не вдалося завантажити міста.')).not.toBeInTheDocument();
        expect(citySelect()).toHaveFocus();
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
          requested.push(new URL(request.url).search);

          return HttpResponse.json({
            items: matches.slice(0, PAGE_SIZE),
            total: matches.length,
            page: 1,
            pages: 1,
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

    it('keeps the previous page on screen, dimmed and busy, while new filters load', async () => {
      const user = userEvent.setup();
      let release: () => void = () => undefined;
      let hasRequestArrived = false;
      const { container } = renderWithProviders(<VacancyListPage />);

      await screen.findAllByRole('heading', { level: 2 });
      const titlesBefore = shownTitles();

      server.use(
        http.get(VACANCIES_URL, async () => {
          await new Promise<void>((resolve) => {
            release = resolve;
            hasRequestArrived = true;
          });

          return HttpResponse.json({ items: [], total: 0, page: 1, pages: 0 });
        }),
      );
      await user.type(searchBox(), 'nothing');
      await user.click(submitButton());

      const region = container.querySelector('[aria-busy]');
      await waitFor(() => expect(region).toHaveAttribute('aria-busy', 'true'));

      expect(shownTitles()).toEqual(titlesBefore);
      expect(screen.getAllByRole('list')[0]).toHaveClass(DIMMED);

      await waitFor(() => expect(hasRequestArrived).toBe(true));
      release();

      expect(await screen.findByText('Нічого не знайдено')).toBeInTheDocument();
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
});
