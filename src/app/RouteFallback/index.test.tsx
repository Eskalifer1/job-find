import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { COPY } from '@/shared/copy';
import { renderWithProviders } from '@/test/renderWithProviders';

import { RouteFallback } from '.';

describe('RouteFallback', () => {
  it('draws the back link and a busy skeleton under a neutral tab title', () => {
    const { container } = renderWithProviders(<RouteFallback />, { url: '/vacancies/1' });

    expect(screen.getByRole('link', { name: COPY.nav.backToList })).toHaveAttribute('href', '/');
    expect(container.querySelector('[aria-busy="true"]')).toBeInTheDocument();
    expect(document.title).toBe(COPY.details.loading);
  });

  it('announces the loading in a status region', () => {
    renderWithProviders(<RouteFallback />, { url: '/vacancies/1' });

    expect(screen.getByRole('status')).toHaveTextContent(COPY.details.loading);
  });
});
