import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/test/renderWithProviders';

import { NotFoundPage } from '.';

describe('NotFoundPage', () => {
  it('says the page is missing and links back to the list', () => {
    renderWithProviders(<NotFoundPage />, { url: '/foo' });

    expect(
      screen.getByRole('heading', { level: 1, name: 'Сторінку не знайдено' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'До списку вакансій' })).toHaveAttribute('href', '/');
  });

  it('sets the document title', () => {
    renderWithProviders(<NotFoundPage />, { url: '/foo' });

    expect(document.title).toBe('Сторінку не знайдено');
  });
});
