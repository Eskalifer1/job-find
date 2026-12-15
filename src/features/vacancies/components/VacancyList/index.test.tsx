import { renderToString } from 'react-dom/server';

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import type { Vacancy } from '@/api/vacancies/vacancySchema';
import { renderWithProviders } from '@/test/renderWithProviders';

import { VacancyListActionsContext } from '../../lib/VacancyListActionsContext';
import { VACANCY_LIST_STATUS, type VacancyListState } from '../../lib/vacancyListState';
import { VacancyList } from '.';

const VACANCY: Vacancy = {
  id: 7,
  title: 'QA-інженер',
  company: { name: 'Техносфера', logo: null },
  city: null,
  salary: null,
  remote: false,
  tags: [],
  description: 'Опис',
  publishedAt: '2026-12-12T11:55:00Z',
  isHot: false,
  isClosed: false,
  isFavorite: false,
};

function busyRegion(container: HTMLElement): HTMLElement {
  const region = container.querySelector<HTMLElement>('[aria-busy]');

  if (!region) {
    throw new Error('The list has no aria-busy region');
  }

  return region;
}

function renderList(state: VacancyListState, onRetry = vi.fn(), onFiltersReset = vi.fn()) {
  return renderWithProviders(
    <VacancyListActionsContext
      value={{ beforePageChange: vi.fn(), beforeFiltersReset: onFiltersReset, retryList: onRetry }}
    >
      <VacancyList state={state} />
    </VacancyListActionsContext>,
  );
}

describe('VacancyList', () => {
  it('shows each vacancy as a card with its own favorite heart', () => {
    renderList({
      status: VACANCY_LIST_STATUS.READY,
      page: 1,
      pages: 1,
      items: [VACANCY],
      total: 1,
      isPlaceholderData: false,
    });

    expect(screen.getByRole('heading', { level: 2, name: 'QA-інженер' })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Зберегти вакансію «QA-інженер»' }),
    ).toBeInTheDocument();
  });

  it('is not busy or dimmed when the data is current', () => {
    const { container } = renderList({
      status: VACANCY_LIST_STATUS.READY,
      page: 1,
      pages: 1,
      items: [VACANCY],
      total: 1,
      isPlaceholderData: false,
    });

    expect(busyRegion(container)).toHaveAttribute('aria-busy', 'false');
    expect(screen.getByRole('article')).not.toHaveClass('bg-surface/70');
  });

  it('dims the previous result and marks the region busy while the next one loads', () => {
    const { container } = renderList({
      status: VACANCY_LIST_STATUS.READY,
      page: 1,
      pages: 1,
      items: [VACANCY],
      total: 1,
      isPlaceholderData: true,
    });

    expect(screen.getByRole('heading', { level: 2, name: 'QA-інженер' })).toBeInTheDocument();
    expect(screen.getByRole('article')).toHaveClass('bg-surface/70', 'border-line/70');
    expect(screen.getByRole('list')).not.toHaveClass('opacity-70');
    expect(busyRegion(container)).toHaveAttribute('aria-busy', 'true');
  });

  it('shows skeletons inside a busy region while loading', () => {
    const { container } = renderList({
      status: VACANCY_LIST_STATUS.LOADING,
      page: null,
      pages: null,
      items: null,
      total: null,
      isPlaceholderData: false,
    });

    expect(busyRegion(container)).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByText('Завантаження вакансій')).toBeInTheDocument();
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });

  it('shows the empty block with a link back to the unfiltered list', () => {
    renderList({
      status: VACANCY_LIST_STATUS.EMPTY,
      page: null,
      pages: 0,
      items: [],
      total: 0,
      isPlaceholderData: false,
    });

    expect(screen.getByText('Нічого не знайдено')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Скинути фільтри' })).toHaveAttribute('href', '/');
  });

  it('tells the filter form when the reset link is used, but not for a modified click', async () => {
    const onFiltersReset = vi.fn();
    const user = userEvent.setup();

    renderList(
      {
        status: VACANCY_LIST_STATUS.EMPTY,
        page: null,
        pages: 0,
        items: [],
        total: 0,
        isPlaceholderData: false,
      },
      vi.fn(),
      onFiltersReset,
    );
    await user.keyboard('{Control>}');
    await user.click(screen.getByRole('link', { name: 'Скинути фільтри' }));

    expect(onFiltersReset).not.toHaveBeenCalled();

    await user.keyboard('{/Control}');
    await user.click(screen.getByRole('link', { name: 'Скинути фільтри' }));

    expect(onFiltersReset).toHaveBeenCalledOnce();
  });

  it('calls the retry handler from the error block', async () => {
    const onRetry = vi.fn();

    renderList(
      {
        status: VACANCY_LIST_STATUS.ERROR,
        page: null,
        pages: null,
        items: null,
        total: null,
        isPlaceholderData: false,
      },
      onRetry,
    );

    await userEvent.setup().click(screen.getByRole('button', { name: 'Спробувати ще раз' }));

    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('says it is loading while the next result replaces an empty one', () => {
    renderList({
      status: VACANCY_LIST_STATUS.EMPTY,
      page: null,
      pages: 0,
      items: [],
      total: 0,
      isPlaceholderData: true,
    });

    expect(screen.getByRole('status')).toHaveTextContent('Завантаження');
    expect(screen.queryByText('Нічого не знайдено')).not.toBeInTheDocument();
  });

  it('tells the page when the reset link is used from the keyboard', async () => {
    const user = userEvent.setup();
    const onFiltersReset = vi.fn();

    renderList(
      {
        status: VACANCY_LIST_STATUS.EMPTY,
        page: null,
        pages: 0,
        items: [],
        total: 0,
        isPlaceholderData: false,
      },
      vi.fn(),
      onFiltersReset,
    );

    await user.tab();
    expect(screen.getByRole('link', { name: 'Скинути фільтри' })).toHaveFocus();
    await user.keyboard('{Enter}');

    expect(onFiltersReset).toHaveBeenCalledOnce();
  });

  it('leaves the filters alone when the reset link is clicked with a non-primary button', async () => {
    const user = userEvent.setup();
    const onFiltersReset = vi.fn();

    renderList(
      {
        status: VACANCY_LIST_STATUS.EMPTY,
        page: null,
        pages: 0,
        items: [],
        total: 0,
        isPlaceholderData: false,
      },
      vi.fn(),
      onFiltersReset,
    );
    await user.pointer({
      keys: '[MouseMiddle]',
      target: screen.getByRole('link', { name: 'Скинути фільтри' }),
    });

    expect(onFiltersReset).not.toHaveBeenCalled();
  });

  it('mounts the status region empty, so its first text is announced', () => {
    const html = renderToString(
      <VacancyList
        state={{
          status: VACANCY_LIST_STATUS.LOADING,
          page: null,
          pages: null,
          items: null,
          total: null,
          isPlaceholderData: false,
        }}
      />,
    );

    expect(html).toContain('<div role="status"></div>');
  });

  it('says the list is loading, not its count, while the next result replaces the current one', () => {
    renderList({
      status: VACANCY_LIST_STATUS.READY,
      page: 1,
      pages: 1,
      items: [VACANCY],
      total: 41,
      isPlaceholderData: true,
    });

    expect(screen.getByRole('status')).toHaveTextContent('Завантаження вакансій');
    expect(screen.getByRole('status')).not.toHaveTextContent('Знайдено');
  });

  it('announces the result count in the status region once ready', () => {
    renderList({
      status: VACANCY_LIST_STATUS.READY,
      page: 1,
      pages: 1,
      items: [VACANCY],
      total: 41,
      isPlaceholderData: false,
    });

    expect(screen.getByRole('status')).toHaveTextContent('Знайдено 41 вакансію');
  });

  it('keeps the status region outside the busy region', () => {
    const { container } = renderList({
      status: VACANCY_LIST_STATUS.LOADING,
      page: null,
      pages: null,
      items: null,
      total: null,
      isPlaceholderData: false,
    });

    expect(busyRegion(container).contains(screen.getByRole('status'))).toBe(false);
  });
});
