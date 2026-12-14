import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { CompanyLogo } from '.';

const LOGO_URL = 'https://logos.example.test/technosphere.png';

describe('CompanyLogo', () => {
  it('draws the image, decorative and lazy, with a reserved box', () => {
    const { container } = render(
      <CompanyLogo name="Техносфера" logo={LOGO_URL} isClosed={false} />,
    );
    const image = container.querySelector('img');

    expect(image).toHaveAttribute('src', LOGO_URL);
    expect(image).toHaveAttribute('alt', '');
    expect(image).toHaveAttribute('loading', 'lazy');
    expect(image).toHaveAttribute('width');
    expect(image).toHaveAttribute('height');
    expect(screen.queryByText('Т')).not.toBeInTheDocument();
  });

  it('draws the first letter of the company when there is no logo', () => {
    const { container } = render(<CompanyLogo name="Синій Кіт" logo={null} isClosed={false} />);

    expect(screen.getByText('С')).toBeInTheDocument();
    expect(container.querySelector('img')).not.toBeInTheDocument();
  });

  it('falls back to the letter when the image fails to load', () => {
    const { container } = render(
      <CompanyLogo name="Техносфера" logo={LOGO_URL} isClosed={false} />,
    );
    const image = container.querySelector('img');

    expect(image).toBeInTheDocument();
    if (image) {
      fireEvent.error(image);
    }

    expect(screen.getByText('Т')).toBeInTheDocument();
    expect(container.querySelector('img')).not.toBeInTheDocument();
  });

  it('dims the logo of a closed vacancy to 70%', () => {
    const { container } = render(<CompanyLogo name="Техносфера" logo={LOGO_URL} isClosed />);

    expect(container.firstElementChild).toHaveClass('opacity-70');
  });

  it('gives the image and the letter the same box, border included', () => {
    const image = render(<CompanyLogo name="Техносфера" logo={LOGO_URL} isClosed={false} />);
    const imageBox = image.container.firstElementChild;
    image.unmount();
    const letter = render(<CompanyLogo name="Техносфера" logo={null} isClosed={false} />);
    const letterBox = letter.container.firstElementChild;

    for (const sizeClass of ['size-12', 'md:size-14', 'shrink-0']) {
      expect(imageBox).toHaveClass(sizeClass);
      expect(letterBox).toHaveClass(sizeClass);
    }
  });

  describe('in the details size', () => {
    it('draws a 56px box that grows to 72px, with the larger radius', () => {
      const { container } = render(
        <CompanyLogo name="Синій Кіт" logo={null} isClosed={false} size="details" />,
      );

      for (const sizeClass of ['size-14', 'md:size-18', 'rounded-logo-lg']) {
        expect(container.firstElementChild).toHaveClass(sizeClass);
      }
      expect(container.firstElementChild).not.toHaveClass('size-12');
    });

    it('reserves the 72px image box', () => {
      const { container } = render(
        <CompanyLogo name="Техносфера" logo={LOGO_URL} isClosed={false} size="details" />,
      );
      const image = container.querySelector('img');

      expect(image).toHaveAttribute('width', '72');
      expect(image).toHaveAttribute('height', '72');
      expect(image).toHaveClass('size-14', 'md:size-18');
    });
  });
});
