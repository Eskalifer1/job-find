import { useState } from 'react';

import { DIMMED } from '@/shared/constants/dimmed';
import { cn } from '@/shared/lib/cn';

import { CARD_CLASSES } from '../../../lib/cardClasses';
import { LetterLogo } from './LetterLogo';

// The size the mock draws on desktop; CSS shrinks it below `md:`. The attributes reserve the box.
const LOGO_SIZE_PX = 56;

/** Props of the company logo. */
interface CompanyLogoProps {
  name: string;
  /** Image URL, or `null` for a company without a logo. */
  logo: string | null;
  isClosed: boolean;
}

/** The company's logo image, or its letter when there is none or the image does not load. */
function CompanyLogo({ name, logo, isClosed }: CompanyLogoProps) {
  // Keyed by URL, so a card that gets a different logo tries the image again.
  const [failedLogo, setFailedLogo] = useState<string | null>(null);

  if (!logo || failedLogo === logo) {
    return <LetterLogo name={name} isClosed={isClosed} />;
  }

  return (
    <img
      src={logo}
      alt=""
      width={LOGO_SIZE_PX}
      height={LOGO_SIZE_PX}
      loading="lazy"
      className={cn(
        CARD_CLASSES.LOGO_BOX,
        'border border-divider bg-surface object-contain',
        isClosed && DIMMED,
      )}
      onError={() => setFailedLogo(logo)}
    />
  );
}

export { CompanyLogo };
