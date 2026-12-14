import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { FavoriteButton } from '.';

describe('FavoriteButton', () => {
  it('is named for its vacancy, so many hearts can be told apart', () => {
    render(<FavoriteButton title="Frontend-розробник" isFavorite={false} />);

    expect(
      screen.getByRole('button', { name: 'Зберегти вакансію «Frontend-розробник»' }),
    ).toBeInTheDocument();
  });

  it.each([false, true])('reports isFavorite=%s as the pressed state', (isFavorite) => {
    render(<FavoriteButton title="QA-інженер" isFavorite={isFavorite} />);

    expect(screen.getByRole('button', { pressed: isFavorite })).toBeInTheDocument();
    expect(screen.queryByRole('button', { pressed: !isFavorite })).not.toBeInTheDocument();
  });

  it('is a plain button, not a submit', () => {
    render(<FavoriteButton title="QA-інженер" isFavorite={false} />);

    expect(screen.getByRole('button')).toHaveAttribute('type', 'button');
  });
});
