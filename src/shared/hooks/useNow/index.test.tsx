import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const ONE_MINUTE_MS = 60_000;

// The clock is module state, so every test loads a fresh one.
let useNow: typeof import('.')['useNow'];

let isHidden = false;

function Clock({ label }: { label: string }) {
  const now = useNow();

  return <p>{`${label} ${now.toISOString()}`}</p>;
}

function setHidden(hidden: boolean): void {
  isHidden = hidden;
  document.dispatchEvent(new Event('visibilitychange'));
}

describe('useNow', () => {
  beforeEach(async () => {
    isHidden = false;
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => isHidden });
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-12T12:00:20Z'));
    vi.resetModules();
    ({ useNow } = await import('.'));
  });

  afterEach(() => {
    vi.useRealTimers();
    Reflect.deleteProperty(document, 'hidden');
  });

  it('starts at the current time', () => {
    render(<Clock label="a" />);

    expect(screen.getByText('a 2026-12-12T12:00:20.000Z')).toBeInTheDocument();
  });

  it('ticks at the start of the next wall-clock minute, not a minute after mounting', () => {
    render(<Clock label="a" />);

    act(() => {
      vi.advanceTimersByTime(39_999);
    });
    expect(screen.getByText('a 2026-12-12T12:00:20.000Z')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByText('a 2026-12-12T12:01:00.000Z')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(ONE_MINUTE_MS);
    });
    expect(screen.getByText('a 2026-12-12T12:02:00.000Z')).toBeInTheDocument();
  });

  it('runs one timer for any number of subscribers, all showing the same moment', () => {
    render(
      <>
        <Clock label="a" />
        <Clock label="b" />
        <Clock label="c" />
      </>,
    );

    expect(vi.getTimerCount()).toBe(1);

    act(() => {
      vi.advanceTimersByTime(40_000);
    });

    expect(screen.getByText('a 2026-12-12T12:01:00.000Z')).toBeInTheDocument();
    expect(screen.getByText('b 2026-12-12T12:01:00.000Z')).toBeInTheDocument();
    expect(screen.getByText('c 2026-12-12T12:01:00.000Z')).toBeInTheDocument();
  });

  it('keeps the timer while one subscriber is left and stops it at zero', () => {
    const first = render(<Clock label="a" />);
    const second = render(<Clock label="b" />);

    first.unmount();
    expect(vi.getTimerCount()).toBe(1);

    second.unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('reads a fresh time when it mounts after a long idle stretch', () => {
    render(<Clock label="a" />).unmount();

    vi.setSystemTime(new Date('2026-12-12T13:30:05Z'));
    render(<Clock label="b" />);

    expect(screen.getByText('b 2026-12-12T13:30:05.000Z')).toBeInTheDocument();
  });

  it('stops while the page is hidden', () => {
    render(<Clock label="a" />);

    act(() => setHidden(true));

    expect(vi.getTimerCount()).toBe(0);
  });

  it('refreshes at once, and ticks on, when the page is shown again', () => {
    render(<Clock label="a" />);
    act(() => setHidden(true));

    vi.setSystemTime(new Date('2026-12-12T12:10:30Z'));
    act(() => setHidden(false));

    expect(screen.getByText('a 2026-12-12T12:10:30.000Z')).toBeInTheDocument();
    expect(vi.getTimerCount()).toBe(1);

    act(() => {
      vi.advanceTimersByTime(30_000);
    });
    expect(screen.getByText('a 2026-12-12T12:11:00.000Z')).toBeInTheDocument();
  });

  it('does not start a timer for a subscriber that mounts while the page is hidden', () => {
    isHidden = true;

    render(<Clock label="a" />);

    expect(vi.getTimerCount()).toBe(0);
  });
});
