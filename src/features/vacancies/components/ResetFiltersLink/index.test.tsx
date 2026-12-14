import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/renderWithProviders';

import { ResetFiltersLink } from '.';

describe('ResetFiltersLink', () => {
  it('links to the unfiltered list and runs the callback on a plain click', async () => {
    const onPlainClick = vi.fn();

    renderWithProviders(<ResetFiltersLink onPlainClick={onPlainClick} />, { url: '/?q=a' });
    const link = screen.getByRole('link', { name: 'Скинути фільтри' });

    expect(link).toHaveAttribute('href', '/');

    await userEvent.setup().click(link);

    expect(onPlainClick).toHaveBeenCalledOnce();
    expect(window.location.search).toBe('');
  });

  it('skips the callback when a modifier key opens a new tab', async () => {
    const onPlainClick = vi.fn();
    const user = userEvent.setup();

    renderWithProviders(<ResetFiltersLink onPlainClick={onPlainClick} />);
    await user.keyboard('{Control>}');
    await user.click(screen.getByRole('link', { name: 'Скинути фільтри' }));

    expect(onPlainClick).not.toHaveBeenCalled();
  });
});
