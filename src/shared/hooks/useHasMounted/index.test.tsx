import { renderToString } from 'react-dom/server';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useHasMounted } from '.';

function Probe() {
  return <p>{useHasMounted() ? 'mounted' : 'first render'}</p>;
}

describe('useHasMounted', () => {
  it('is false in the first render and true once the component has mounted', () => {
    expect(renderToString(<Probe />)).toContain('first render');

    render(<Probe />);

    expect(screen.getByText('mounted')).toBeInTheDocument();
  });
});
