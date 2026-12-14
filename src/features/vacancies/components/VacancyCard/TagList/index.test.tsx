import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { COPY } from '@/shared/copy';

import { TagList } from '.';

const NINE_TAGS = [
  'React',
  'TypeScript',
  'Redux',
  'GraphQL',
  'Jest',
  'Webpack',
  'CI/CD',
  'Git',
  'Agile',
];

describe('TagList', () => {
  it('shows every tag and no "+N" chip when the row has no layout', () => {
    render(<TagList tags={NINE_TAGS} />);

    expect(screen.getAllByRole('listitem')).toHaveLength(NINE_TAGS.length);
    expect(screen.queryByText(/^\+\d+$/)).not.toBeInTheDocument();
  });

  it('is a list named "Теги"', () => {
    render(<TagList tags={['React', 'Redux']} />);

    expect(screen.getByRole('list', { name: 'Теги' })).toBeInTheDocument();
    expect(screen.getByText('React')).toBeInTheDocument();
    expect(screen.getByText('Redux')).toBeInTheDocument();
  });

  it('shows a tag the API repeats as often as it is sent, without a duplicate-key warning', () => {
    const logged = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    render(<TagList tags={['React', 'React', 'Redux']} />);

    expect(screen.getAllByText('React')).toHaveLength(2);
    expect(logged).not.toHaveBeenCalled();
  });

  describe('when the row measures narrower than its tags', () => {
    // jsdom has no layout: the row is 100px wide and each tag 40px, so one tag leaves room for the 52px chip.
    function mockRowLayout(): void {
      vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
        this: Element,
      ) {
        const index = Array.from(this.parentElement?.children ?? []).indexOf(this);

        return this.tagName === 'UL'
          ? new DOMRect(0, 0, 100, 30)
          : new DOMRect(index * 40, 0, 40, 30);
      });
    }

    it('replaces the tags that do not fit with a "+N" chip that names them for a screen reader', () => {
      mockRowLayout();

      render(<TagList tags={NINE_TAGS} />);

      expect(screen.getAllByRole('listitem')).toHaveLength(2);
      expect(screen.getByText('+8')).toBeInTheDocument();
      expect(
        screen.getByText(COPY.card.hiddenTags(NINE_TAGS.slice(1).join(', '))),
      ).toBeInTheDocument();
    });

    it('marks the row as overflowing only while the chip shows', () => {
      mockRowLayout();

      const { rerender } = render(<TagList tags={NINE_TAGS} />);

      expect(screen.getByRole('list', { name: 'Теги' })).toHaveAttribute('data-overflow');

      rerender(<TagList tags={['React', 'Redux']} />);

      expect(screen.getByRole('list', { name: 'Теги' })).not.toHaveAttribute('data-overflow');
    });
  });

  it('lets only the first tag truncate, and shorten while the chip needs room', () => {
    render(<TagList tags={['React', 'Redux']} />);

    const [first] = screen.getAllByRole('listitem');

    expect(first).toHaveClass(
      'first:truncate',
      'first:max-w-full',
      'group-data-overflow:first:max-w-[calc(100%-var(--chip-width))]',
      'shrink-0',
      'whitespace-nowrap',
    );
  });

  it('publishes the width it reserves for the "+N" chip, which the first tag leaves free', () => {
    render(<TagList tags={['React', 'Redux']} />);

    expect(screen.getByRole('list', { name: 'Теги' })).toHaveClass('[--chip-width:52px]');
  });
});
