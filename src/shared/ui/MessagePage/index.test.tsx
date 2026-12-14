import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/test/renderWithProviders';

import { MessagePage } from '.';

describe('MessagePage', () => {
  it('shows the title as the page heading, with one link', () => {
    renderWithProviders(<MessagePage title="Заголовок" linkLabel="Назад" linkHref="/" />);

    expect(screen.getByRole('heading', { level: 1, name: 'Заголовок' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Назад' })).toHaveAttribute('href', '/');
  });

  it('sets the document title to the same text', () => {
    renderWithProviders(<MessagePage title="Заголовок" linkLabel="Назад" linkHref="/" />);

    expect(document.title).toBe('Заголовок');
  });
});
