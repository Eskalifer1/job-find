import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { useFocusBeforeAction } from '.';

interface RetryRegionProps {
  action: () => void;
}

function RetryRegion({ action }: RetryRegionProps) {
  const { targetRef, runAction, focusTarget } = useFocusBeforeAction<HTMLDivElement>(action);

  return (
    <div>
      <div ref={targetRef} tabIndex={-1} data-testid="target" />
      <button type="button" onClick={runAction}>
        Retry
      </button>
      <button type="button" onClick={focusTarget}>
        Only focus
      </button>
    </div>
  );
}

function DetachedRetry({ action }: RetryRegionProps) {
  const { runAction } = useFocusBeforeAction<HTMLDivElement>(action);

  return (
    <button type="button" onClick={runAction}>
      Retry
    </button>
  );
}

describe('useFocusBeforeAction', () => {
  it('moves focus to the target, then runs the action', async () => {
    const action = vi.fn(() => {
      expect(screen.getByTestId('target')).toHaveFocus();
    });
    render(<RetryRegion action={action} />);

    await userEvent.setup().click(screen.getByRole('button', { name: 'Retry' }));

    expect(action).toHaveBeenCalledOnce();
  });

  it('moves focus alone, without the action', async () => {
    const action = vi.fn();
    render(<RetryRegion action={action} />);

    await userEvent.setup().click(screen.getByRole('button', { name: 'Only focus' }));

    expect(screen.getByTestId('target')).toHaveFocus();
    expect(action).not.toHaveBeenCalled();
  });

  it('still runs the action when the target is not mounted', async () => {
    const action = vi.fn();
    render(<DetachedRetry action={action} />);

    await userEvent.setup().click(screen.getByRole('button', { name: 'Retry' }));

    expect(action).toHaveBeenCalledOnce();
  });
});
