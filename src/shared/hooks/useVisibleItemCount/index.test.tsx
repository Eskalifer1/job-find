import { useRef } from 'react';

import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useVisibleItemCount } from '.';

interface Item {
  id: string;
  width: number;
}

const CHIP_WIDTH = 20;
const ITEMS: Item[] = ['a', 'b', 'c', 'd', 'e'].map((id) => ({ id, width: 40 }));
const NARROW_ITEMS: Item[] = ['f', 'g', 'h', 'i', 'j'].map((id) => ({ id, width: 20 }));

// jsdom has no layout: the list is a one-line row, so each child ends where the widths before it
// (and its own) add up, and the list is `listWidth` wide. `scale` stands for a font swap.
let listWidth = 100;
let scale = 1;

function widthOf(element: Element): number {
  return element.hasAttribute('data-width')
    ? Number(element.getAttribute('data-width')) * scale
    : listWidth;
}

function fakeRect(this: Element): DOMRect {
  const row = this.parentElement?.hasAttribute('data-list') ? this.parentElement : null;

  if (!row) {
    return new DOMRect(0, 0, widthOf(this), 20);
  }

  let right = 0;

  for (const sibling of row.children) {
    right += widthOf(sibling);

    if (sibling === this) {
      break;
    }
  }

  return new DOMRect(right - widthOf(this), 0, widthOf(this), 20);
}

interface HarnessProps {
  items: Item[];
  onRender?: (visibleCount: number) => void;
}

function Harness({ items, onRender }: HarnessProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const visibleCount = useVisibleItemCount(listRef, items, CHIP_WIDTH);

  onRender?.(visibleCount);

  return (
    <ul ref={listRef} data-list="">
      {items.slice(0, visibleCount).map(({ id, width }) => (
        <li key={id} data-width={width}>
          {id}
        </li>
      ))}
      {visibleCount < items.length ? (
        <li data-width={CHIP_WIDTH}>+{items.length - visibleCount}</li>
      ) : null}
    </ul>
  );
}

function shownIds(): string[] {
  return screen
    .queryAllByRole('listitem')
    .map((item) => item.textContent ?? '')
    .filter((text) => !text.startsWith('+'));
}

function sizeEntry(target: Element, inlineSize: number): ResizeObserverEntry {
  const size = { inlineSize, blockSize: 20 };

  return {
    target,
    contentRect: new DOMRectReadOnly(0, 0, inlineSize, 20),
    contentBoxSize: [size],
    borderBoxSize: [size],
    devicePixelContentBoxSize: [size],
  };
}

describe('useVisibleItemCount', () => {
  let observed: Element[];
  let report: (entries: ResizeObserverEntry[]) => void;

  beforeEach(() => {
    listWidth = 100;
    scale = 1;
    observed = [];
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(fakeRect);
    vi.stubGlobal(
      'ResizeObserver',
      class FakeResizeObserver implements ResizeObserver {
        constructor(callback: ResizeObserverCallback) {
          report = (entries) => callback(entries, this);
        }
        observe(target: Element): void {
          observed.push(target);
        }
        unobserve(): void {}
        disconnect(): void {
          observed = [];
        }
      },
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows every item when they all fit on the line', () => {
    listWidth = 1000;

    render(<Harness items={ITEMS} />);

    expect(shownIds()).toEqual(['a', 'b', 'c', 'd', 'e']);
    expect(screen.queryByText(/^\+/)).not.toBeInTheDocument();
  });

  it('hides what overflows and leaves room for the chip on the line', () => {
    render(<Harness items={ITEMS} />);

    expect(shownIds()).toEqual(['a', 'b']);
    expect(screen.getByText('+3')).toBeInTheDocument();
  });

  it('gives up another item when the chip would not fit beside it', () => {
    listWidth = 99;

    render(<Harness items={ITEMS} />);

    expect(shownIds()).toEqual(['a']);
    expect(screen.getByText('+4')).toBeInTheDocument();
  });

  it('always shows the first item, even when the line is narrower than it', () => {
    listWidth = 10;

    render(<Harness items={ITEMS} />);

    expect(shownIds()).toEqual(['a']);
    expect(screen.getByText('+4')).toBeInTheDocument();
  });

  it('shows nothing, and no chip, for an empty list', () => {
    render(<Harness items={[]} />);

    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
  });

  it('renders every item once, then the measured count, in one pass', () => {
    const rendered: number[] = [];

    render(<Harness items={ITEMS} onRender={(count) => rendered.push(count)} />);

    expect(rendered).toEqual([5, 2]);
  });

  it('observes the list and every rendered item', () => {
    render(<Harness items={ITEMS} />);

    const list = screen.getByRole('list');

    expect(observed).toContain(list);
    for (const item of screen.getAllByRole('listitem')) {
      expect(observed).toContain(item);
    }
  });

  it('measures again when the list is resized', () => {
    render(<Harness items={ITEMS} />);

    listWidth = 1000;
    act(() => report([sizeEntry(screen.getByRole('list'), 1000)]));

    expect(shownIds()).toEqual(['a', 'b', 'c', 'd', 'e']);
    expect(screen.queryByText(/^\+/)).not.toBeInTheDocument();

    listWidth = 100;
    act(() => report([sizeEntry(screen.getByRole('list'), 100)]));

    expect(shownIds()).toEqual(['a', 'b']);
  });

  it('measures again when an item changes size, as when a web font replaces the fallback', () => {
    render(<Harness items={ITEMS} />);
    const first = screen.getByText('a');

    scale = 0.6;
    act(() => report([sizeEntry(first, 24)]));

    expect(shownIds()).toEqual(['a', 'b', 'c']);
    expect(screen.getByText('+2')).toBeInTheDocument();
  });

  it('does not measure again for sizes the observer reports on first observing', () => {
    const rendered: number[] = [];

    render(<Harness items={ITEMS} onRender={(count) => rendered.push(count)} />);
    act(() =>
      report([
        sizeEntry(screen.getByRole('list'), 100),
        ...screen
          .getAllByRole('listitem')
          .map((item) => sizeEntry(item, Number(item.getAttribute('data-width')))),
      ]),
    );

    expect(rendered).toEqual([5, 2]);
  });

  it('measures again when the items change but their count does not', () => {
    const { rerender } = render(<Harness items={ITEMS} />);

    expect(shownIds()).toEqual(['a', 'b']);

    rerender(<Harness items={NARROW_ITEMS} />);

    expect(shownIds()).toEqual(['f', 'g', 'h', 'i', 'j']);
    expect(screen.queryByText(/^\+/)).not.toBeInTheDocument();
  });

  it('measures again when the item count changes', () => {
    const { rerender } = render(<Harness items={ITEMS.slice(0, 2)} />);

    expect(shownIds()).toEqual(['a', 'b']);

    rerender(<Harness items={ITEMS} />);

    expect(shownIds()).toEqual(['a', 'b']);
    expect(screen.getByText('+3')).toBeInTheDocument();
  });
});
