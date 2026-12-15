import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/renderWithProviders';

import { VacancyListActionsContext } from '../../lib/VacancyListActionsContext';
import { ResetFiltersLink } from '.';

function renderResetLink(beforeFiltersReset: () => void, url = '/') {
  return renderWithProviders(
    <VacancyListActionsContext
      value={{ beforePageChange: vi.fn(), beforeFiltersReset, retryList: vi.fn() }}
    >
      <ResetFiltersLink />
    </VacancyListActionsContext>,
    { url },
  );
}

describe('ResetFiltersLink', () => {
  it('links to the unfiltered list and runs the callback on a plain click', async () => {
    const onPlainClick = vi.fn();

    renderResetLink(onPlainClick, '/?q=a');
    const link = screen.getByRole('link', { name: 'Скинути фільтри' });

    expect(link).toHaveAttribute('href', '/');

    await userEvent.setup().click(link);

    expect(onPlainClick).toHaveBeenCalledOnce();
    expect(window.location.search).toBe('');
  });

  it('skips the callback when a modifier key opens a new tab', async () => {
    const onPlainClick = vi.fn();
    const user = userEvent.setup();

    renderResetLink(onPlainClick);
    await user.keyboard('{Control>}');
    await user.click(screen.getByRole('link', { name: 'Скинути фільтри' }));

    expect(onPlainClick).not.toHaveBeenCalled();
  });
});
