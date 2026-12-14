import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import type { Vacancy } from '@/api/vacancies/vacancySchema';
import { renderWithProviders } from '@/test/renderWithProviders';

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

function renderList(state: VacancyListState, onRetry = vi.fn()) {
  return renderWithProviders(<VacancyList state={state} onRetry={onRetry} />);
}

describe('VacancyList', () => {
  it('shows each vacancy as a card with its own favorite heart', () => {
    renderList({
      status: VACANCY_LIST_STATUS.READY,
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
      items: [VACANCY],
      total: 1,
      isPlaceholderData: false,
    });

    expect(busyRegion(container)).toHaveAttribute('aria-busy', 'false');
    expect(screen.getByRole('list')).not.toHaveClass('opacity-70');
  });

  it('dims the previous result and marks the region busy while the next one loads', () => {
    const { container } = renderList({
      status: VACANCY_LIST_STATUS.READY,
      items: [VACANCY],
      total: 1,
      isPlaceholderData: true,
    });

    expect(screen.getByRole('heading', { level: 2, name: 'QA-інженер' })).toBeInTheDocument();
    expect(screen.getByRole('list')).toHaveClass('opacity-70', 'motion-safe:transition-opacity');
    expect(busyRegion(container)).toHaveAttribute('aria-busy', 'true');
  });

  it('shows skeletons inside a busy region while loading', () => {
    const { container } = renderList({
      status: VACANCY_LIST_STATUS.LOADING,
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
      items: [],
      total: 0,
      isPlaceholderData: false,
    });

    expect(screen.getByText('Нічого не знайдено')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Скинути фільтри' })).toHaveAttribute('href', '/');
  });

  it('calls the retry handler from the error block and moves focus to the list region', async () => {
    const onRetry = vi.fn();
    const { container } = renderList(
      { status: VACANCY_LIST_STATUS.ERROR, items: null, total: null, isPlaceholderData: false },
      onRetry,
    );

    await userEvent.setup().click(screen.getByRole('button', { name: 'Спробувати ще раз' }));

    expect(onRetry).toHaveBeenCalledOnce();
    expect(busyRegion(container)).toHaveFocus();
  });

  it('keeps the status region outside the busy region', () => {
    const { container } = renderList({
      status: VACANCY_LIST_STATUS.LOADING,
      items: null,
      total: null,
      isPlaceholderData: false,
    });

    expect(busyRegion(container).contains(screen.getByRole('status'))).toBe(false);
  });
});
