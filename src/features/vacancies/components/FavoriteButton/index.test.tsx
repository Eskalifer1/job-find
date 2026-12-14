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

  it.each([
    [false, 'false'],
    [true, 'true'],
  ])('reports isFavorite=%s as aria-pressed=%s', (isFavorite, pressed) => {
    render(<FavoriteButton title="QA-інженер" isFavorite={isFavorite} />);

    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', pressed);
  });

  it('is a plain button, not a submit', () => {
    render(<FavoriteButton title="QA-інженер" isFavorite={false} />);

    expect(screen.getByRole('button')).toHaveAttribute('type', 'button');
  });

  it.each([
    [false, false],
    [true, true],
  ])('draws the heart filled only when isFavorite=%s', (isFavorite, isFilled) => {
    render(<FavoriteButton title="QA-інженер" isFavorite={isFavorite} />);

    const heart = screen.getByRole('button').querySelector('svg');

    expect(heart).toHaveAttribute('aria-hidden', 'true');
    expect(heart?.classList.contains('fill-current')).toBe(isFilled);
  });

  it('sizes the heart by class, since the icon file carries no dimensions', () => {
    render(<FavoriteButton title="QA-інженер" isFavorite={false} />);

    expect(screen.getByRole('button').querySelector('svg')).toHaveClass('size-6');
  });
});
