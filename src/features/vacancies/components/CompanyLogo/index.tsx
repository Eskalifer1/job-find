import { useState } from 'react';

import { DIMMED } from '@/shared/constants/dimmed';
import { cn } from '@/shared/lib/cn';

import { LOGO_SIZES, type LogoSize } from '../../lib/logoSizes';
import { LetterLogo } from './LetterLogo';

interface CompanyLogoProps {
  name: string;
  logo: string | null;
  isClosed: boolean;
  size?: LogoSize;
}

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
