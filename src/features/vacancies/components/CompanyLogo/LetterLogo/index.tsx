import { DIMMED } from '@/shared/constants/dimmed';
import { cn } from '@/shared/lib/cn';

import { LOGO_SIZES, type LogoSize } from '../../../lib/logoSizes';
import { pickLogoColorClass } from '../../../lib/pickLogoColorClass';

/** Props of the letter logo. */
interface LetterLogoProps {
  name: string;
  isClosed: boolean;
  size: LogoSize;
}

function firstLetter(name: string): string {
  return Array.from(name.trim())[0]?.toUpperCase() ?? '';
}

/** The stand-in for a missing logo: the company's first letter on a color picked by its name. */
function LetterLogo({ name, isClosed, size }: LetterLogoProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        LOGO_SIZES[size].box,
        pickLogoColorClass(name),
        'flex items-center justify-center font-semibold text-surface',
        LOGO_SIZES[size].letter,
        isClosed && DIMMED,
      )}
    >
      {firstLetter(name)}
    </div>
  );
}

export { LetterLogo };
