import { useState } from 'react';

import { DIMMED } from '@/shared/constants/dimmed';
import { cn } from '@/shared/lib/cn';

import { LOGO_SIZES, type LogoSize } from '../../lib/logoSizes';
import { LetterLogo } from './LetterLogo';

/** Props of the company logo. */
interface CompanyLogoProps {
  name: string;
  /** Image URL, or `null` for a company without a logo. */
  logo: string | null;
  isClosed: boolean;
  /** Where the logo is drawn; the card's by default. */
  size?: LogoSize;
}

/** The company's logo image, or its letter when there is none or the image does not load. */
function CompanyLogo({ name, logo, isClosed, size = 'card' }: CompanyLogoProps) {
  // Keyed by URL, so a card that gets a different logo tries the image again.
  const [failedLogo, setFailedLogo] = useState<string | null>(null);

  if (!logo || failedLogo === logo) {
    return <LetterLogo name={name} isClosed={isClosed} size={size} />;
  }

  return (
    <img
      src={logo}
      alt=""
      width={LOGO_SIZES[size].imagePx}
      height={LOGO_SIZES[size].imagePx}
      loading="lazy"
      className={cn(
        LOGO_SIZES[size].box,
        'border border-divider bg-surface object-contain',
        isClosed && DIMMED,
      )}
      onError={() => setFailedLogo(logo)}
    />
  );
}

export { CompanyLogo };
