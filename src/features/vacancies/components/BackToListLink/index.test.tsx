import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { vacancyPath } from '@/shared/constants/routes';
import { COPY } from '@/shared/copy';
import { renderWithProviders } from '@/test/renderWithProviders';

import { FROM_LIST_STATE } from '../../lib/fromListState';
import { BackToListLink } from '.';

const LIST_URL = '/?q=react&city=1&page=2';

function locationOf(): string {
  return window.location.pathname + window.location.search;
}

const link = () => screen.getByRole('link', { name: COPY.nav.backToList });

describe('BackToListLink', () => {
  it('always points at the list', () => {
    renderWithProviders(<BackToListLink />, { url: vacancyPath(7) });

    expect(link()).toHaveAttribute('href', '/');
  });

  describe('when the User came from the list', () => {
    async function openFromList() {
      const rendered = renderWithProviders(<BackToListLink />, { url: LIST_URL });

      await act(() => rendered.router.navigate(vacancyPath(7), { state: FROM_LIST_STATE }));

      return rendered;
    }

    it('goes back in history on a plain click, so the list returns as it was', async () => {
      await openFromList();
      const historyLength = window.history.length;

      await userEvent.click(link());

      await waitFor(() => expect(locationOf()).toBe(LIST_URL));
      expect(window.history.length).toBe(historyLength);
    });

    it.each(['Control', 'Meta', 'Shift', 'Alt'])(
      'leaves a click with %s held to the browser',
      async (modifier) => {
        await openFromList();

        const user = userEvent.setup();

        await user.keyboard(`{${modifier}>}`);
        await user.click(link());

        expect(locationOf()).toBe(vacancyPath(7));
      },
    );

    it('leaves a middle click to the browser', async () => {
      await openFromList();

      await userEvent.pointer({ keys: '[MouseMiddle]', target: link() });

      expect(locationOf()).toBe(vacancyPath(7));
    });

    it('goes back on Enter too', async () => {
      await openFromList();
      link().focus();

      await userEvent.keyboard('{Enter}');

      await waitFor(() => expect(locationOf()).toBe(LIST_URL));
    });
  });

  describe('when the User did not come from the list', () => {
    it('is an ordinary link: it pushes the list onto the history', async () => {
      const { router } = renderWithProviders(<BackToListLink />, { url: vacancyPath(7) });

      await userEvent.click(link());

      await waitFor(() => expect(router.state.location.pathname).toBe('/'));
      expect(router.state.historyAction).toBe('PUSH');
    });

    it('ignores a state that is not the list link’s', async () => {
      const { router } = renderWithProviders(<BackToListLink />, { url: LIST_URL });

      await act(() => router.navigate(vacancyPath(7), { state: { fromList: 'yes' } }));
      await userEvent.click(link());

      await waitFor(() => expect(router.state.location.pathname).toBe('/'));
      expect(router.state.location.search).toBe('');
    });
  });
});
