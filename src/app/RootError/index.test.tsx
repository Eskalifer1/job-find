import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/test/renderWithProviders';

import { RootError } from '.';

describe('RootError', () => {
  it('says something went wrong, in Ukrainian, with a link home', () => {
    renderWithProviders(<RootError />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Щось пішло не так' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'До списку вакансій' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(document.title).toBe('Щось пішло не так');
  });
});
