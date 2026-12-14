import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { COPY } from '@/shared/copy';

import { DemoBanner } from '.';

describe('DemoBanner', () => {
  it('says the data is a demo, as plain text rather than an alert', () => {
    render(<DemoBanner />);

    expect(screen.getByText(COPY.demo.banner)).toBeVisible();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('is a named landmark, so its text sits inside a region of the page', () => {
    render(<DemoBanner />);

    expect(screen.getByRole('complementary', { name: COPY.demo.bannerLabel })).toHaveTextContent(
      COPY.demo.banner,
    );
  });
});
