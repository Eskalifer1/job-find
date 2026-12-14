import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Skeleton } from '.';

describe('Skeleton', () => {
  it('pulses on the divider color, only for users who allow motion', () => {
    const { container } = render(<Skeleton />);

    expect(container.firstElementChild).toHaveClass('bg-divider', 'motion-safe:animate-pulse');
  });

  it('takes its size and shape from the caller', () => {
    const { container } = render(<Skeleton className="h-4 w-1/2 rounded-full" />);

    expect(container.firstElementChild).toHaveClass('h-4', 'w-1/2', 'rounded-full', 'bg-divider');
  });
});
