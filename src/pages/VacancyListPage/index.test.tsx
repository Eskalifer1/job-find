import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw/http';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { buildApiUrl } from '@/api/client/buildApiUrl';
import { HTTP_STATUS } from '@/api/client/httpStatus';
import { vacancyKeys } from '@/api/vacancies/vacancyKeys';
import type { VacancyPage } from '@/api/vacancies/vacancySchema';
import { createVacancyFixtures } from '@/mocks/fixtures/vacancies';
import { server } from '@/mocks/server';
import { renderWithProviders } from '@/test/renderWithProviders';

import { VacancyListPage } from '.';

const NOW = new Date('2026-12-12T12:00:00Z');
const PAGE_SIZE = 10;
const VACANCIES_URL = buildApiUrl('/vacancies').href;

function newestFirst(first: { publishedAt: string; id: number }, second: typeof first): number {
  return Date.parse(second.publishedAt) - Date.parse(first.publishedAt) || second.id - first.id;
}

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
    expect(screen.getByText('Спробуйте змінити запит або скинути фільтри.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Скинути фільтри' })).toHaveAttribute('href', '/');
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
    expect(document.body).not.toHaveFocus();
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
});
