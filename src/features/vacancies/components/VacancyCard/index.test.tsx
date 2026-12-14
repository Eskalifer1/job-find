import { QueryClient } from '@tanstack/react-query';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw/http';
import { describe, expect, it } from 'vitest';

import { buildApiUrl } from '@/api/client/buildApiUrl';
import { HTTP_STATUS } from '@/api/client/httpStatus';
import { vacancyKeys } from '@/api/vacancies/vacancyKeys';
import type { Vacancy } from '@/api/vacancies/vacancySchema';
import { server } from '@/mocks/server';
import { renderWithProviders } from '@/test/renderWithProviders';

import { VacancyCard } from '.';

const NOW = new Date('2026-12-12T12:00:00Z');

const VACANCY: Vacancy = {
  id: 1,
  title: 'Senior React Developer',
  company: { name: 'Техносфера', logo: null },
  city: { id: 1, name: 'Київ' },
  salary: { from: 90000, to: 130000 },
  remote: true,
  tags: ['React', 'TypeScript'],
  description: 'Опис',
  publishedAt: '2026-12-12T11:55:00Z',
  isHot: false,
  isClosed: false,
  isFavorite: false,
};

function renderCard(overrides: Partial<Vacancy> = {}) {
  return renderWithProviders(<VacancyCard vacancy={{ ...VACANCY, ...overrides }} now={NOW} />);
}

describe('VacancyCard', () => {
  it('shows the company, location, salary, tags and date', () => {
    renderCard();

    expect(screen.getByText('Техносфера')).toBeInTheDocument();
    expect(screen.getByText('Київ · Віддалено')).toBeInTheDocument();
    expect(screen.getByText('90 000 – 130 000 грн')).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Теги' })).toBeInTheDocument();
    expect(screen.getByText('5 хвилин тому')).toHaveAttribute('datetime', VACANCY.publishedAt);
  });

  it('puts the full date in the date tooltip', () => {
    renderCard();

    expect(screen.getByText('5 хвилин тому')).toHaveAttribute('title', '12 грудня 2026 р. о 13:55');
  });

  it('links the title to the details and keeps the full title in the tooltip', () => {
    renderCard();

    const link = screen.getByRole('link', { name: 'Senior React Developer' });

    expect(link).toHaveAttribute('href', '/vacancies/1');
    expect(link).toHaveAttribute('title', 'Senior React Developer');
  });

  it('tells the details page the User came from the list', async () => {
    const { router } = renderCard();

    await userEvent.setup().click(screen.getByRole('link', { name: 'Senior React Developer' }));

    expect(router.state.location.pathname).toBe('/vacancies/1');
    expect(router.state.location.state).toEqual({ fromList: true });
  });

  it('has one tab stop for the link and one for the heart', async () => {
    renderCard();
    const user = userEvent.setup();

    await user.tab();
    expect(screen.getByRole('link', { name: 'Senior React Developer' })).toHaveFocus();

    await user.tab();
    expect(
      screen.getByRole('button', { name: 'Зберегти вакансію «Senior React Developer»' }),
    ).toHaveFocus();

    await user.tab();
    expect(document.body).toHaveFocus();
  });

  it('prefetches the details when the link is hovered', async () => {
    const { queryClient } = renderCard();

    await userEvent.setup().hover(screen.getByRole('link', { name: 'Senior React Developer' }));

    await waitFor(() => expect(queryClient.getQueryData(vacancyKeys.detail(1))).toBeDefined());
  });

  it('prefetches the details when the link takes focus', async () => {
    const { queryClient } = renderCard();

    await userEvent.setup().tab();

    await waitFor(() => expect(queryClient.getQueryData(vacancyKeys.detail(1))).toBeDefined());
  });

  it('shows the hot badge', () => {
    renderCard({ isHot: true });

    expect(screen.getByText('Гаряча')).toBeInTheDocument();
    expect(screen.queryByText('Вакансію закрито')).not.toBeInTheDocument();
  });

  it('shows the closed badge and mutes the title and salary', () => {
    renderCard({ isClosed: true });

    expect(screen.getByText('Вакансію закрито')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2 })).toHaveClass('text-muted');
    expect(screen.getByText('90 000 – 130 000 грн')).toHaveClass('text-muted');
  });

  it('shows no badge on an ordinary vacancy', () => {
    renderCard();

    expect(screen.queryByText('Гаряча')).not.toBeInTheDocument();
    expect(screen.queryByText('Вакансію закрито')).not.toBeInTheDocument();
  });

  it('draws no salary row without a salary', () => {
    renderCard({ salary: null });

    expect(screen.queryByText(/грн/)).not.toBeInTheDocument();
  });

  it('draws no location row without a city and remote work', () => {
    renderCard({ city: null, remote: false });

    expect(screen.queryByText(/Київ|Віддалено/)).not.toBeInTheDocument();
  });

  it('draws no tag row without tags', () => {
    renderCard({ tags: [] });

    expect(screen.queryByRole('list', { name: 'Теги' })).not.toBeInTheDocument();
  });

  it('draws the first letter when the company has no logo', () => {
    renderCard();

    expect(screen.getByText('Т')).toBeInTheDocument();
  });

  it('draws the keyboard focus ring on the card, not on the clipped title link', () => {
    renderCard();

    expect(screen.getByRole('article')).toHaveClass('has-[a:focus-visible]:outline-2');
    expect(screen.getByRole('link', { name: 'Senior React Developer' })).toHaveClass(
      'focus-visible:outline-none',
    );
  });

  it('lifts the date above the stretched link so its tooltip can show', () => {
    renderCard();

    expect(screen.getByText('5 хвилин тому')).toHaveClass('relative', 'z-10');
  });

  it('reorders only from md:, so a phone reads the DOM order it draws', () => {
    const { container } = renderCard({ isHot: true });

    const reordered = Array.from(container.querySelectorAll('*')).flatMap((element) =>
      Array.from(element.classList).filter((name) => /(^|:)-?order-/.test(name)),
    );

    expect(reordered.length).toBeGreaterThan(0);
    for (const name of reordered) {
      expect(name).toMatch(/^md:/);
    }
  });

  it('shrinks the date to its text, so a tap beside it still reaches the link', () => {
    renderCard();

    expect(screen.getByText('5 хвилин тому')).toHaveClass('justify-self-start');
  });

  it('reads the title, the company, then the badges, as the phone draws them', () => {
    renderCard({ isHot: true, isClosed: true });

    const title = screen.getByRole('heading', { level: 2 });
    const company = screen.getByText('Техносфера');
    const [hot, closed] = [screen.getByText('Гаряча'), screen.getByText('Вакансію закрито')];

    expect(title.compareDocumentPosition(company) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(company.compareDocumentPosition(hot) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(company.compareDocumentPosition(closed) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('retries a failed prefetch as any read does', async () => {
    let requests = 0;
    server.use(
      http.get(buildApiUrl('/vacancies/:id').href, () => {
        requests += 1;

        return new HttpResponse(null, { status: HTTP_STATUS.SERVER_ERROR });
      }),
    );
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: 2, retryDelay: 0 } },
    });
    renderWithProviders(<VacancyCard vacancy={VACANCY} now={NOW} />, {
      queryClient,
    });

    await userEvent.setup().hover(screen.getByRole('link', { name: 'Senior React Developer' }));

    await waitFor(() =>
      expect(queryClient.getQueryState(vacancyKeys.detail(1))?.status).toBe('error'),
    );
    expect(requests).toBe(3);
  });
});
