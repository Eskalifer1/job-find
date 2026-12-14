import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { FavoriteToggle } from '.';

describe('FavoriteToggle', () => {
  it.each([
    [false, 'Зберегти'],
    [true, 'Збережено'],
  ])('with isFavorite=%s shows "%s" as its name', (isFavorite, text) => {
    render(<FavoriteToggle isFavorite={isFavorite} />);

    const toggle = screen.getByRole('button', { name: text });

    expect(toggle).toHaveTextContent(text);
    expect(toggle).toHaveAttribute('type', 'button');
  });

  it.each([false, true])(
    'leaves the state to its visible text, with no aria-pressed (isFavorite=%s)',
    (isFavorite) => {
      render(<FavoriteToggle isFavorite={isFavorite} />);

      expect(screen.getByRole('button')).not.toHaveAttribute('aria-pressed');
    },
  );

  it('fills the heart only when saved', () => {
    const { container, rerender } = render(<FavoriteToggle isFavorite={false} />);

    expect(container.querySelector('svg')).not.toHaveClass('fill-current');

    rerender(<FavoriteToggle isFavorite />);

    expect(container.querySelector('svg')).toHaveClass('fill-current');
  });
});
