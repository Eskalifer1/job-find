import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { PageContainer } from '.';

describe('PageContainer', () => {
  it('centers its children in the page column', () => {
    render(<PageContainer>Вміст</PageContainer>);

    expect(screen.getByText('Вміст')).toHaveClass('mx-auto', 'max-w-page', 'px-4', 'md:px-10');
  });

  it('is a plain block by default and the main landmark when asked', () => {
    const { rerender } = render(<PageContainer>Вміст</PageContainer>);

    expect(screen.queryByRole('main')).not.toBeInTheDocument();

    rerender(<PageContainer as="main">Вміст</PageContainer>);

    expect(screen.getByRole('main')).toHaveTextContent('Вміст');
  });

  it.each([
    ['content', ['py-6', 'md:py-10']],
    ['strip', ['py-2']],
  ] as const)('pads the %s variant vertically', (variant, classes) => {
    render(<PageContainer variant={variant}>Вміст</PageContainer>);

    expect(screen.getByText('Вміст')).toHaveClass(...classes);
  });
});
