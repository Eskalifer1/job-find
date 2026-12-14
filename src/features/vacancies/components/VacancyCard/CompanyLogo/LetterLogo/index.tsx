import { DIMMED } from '@/shared/constants/dimmed';
import { cn } from '@/shared/lib/cn';

import { CARD_CLASSES } from '../../../../lib/cardClasses';
import { pickLogoColorClass } from '../../../../lib/pickLogoColorClass';

/** Props of the letter logo. */
interface LetterLogoProps {
  name: string;
  isClosed: boolean;
}

function firstLetter(name: string): string {
  return Array.from(name.trim())[0]?.toUpperCase() ?? '';
}

/** The stand-in for a missing logo: the company's first letter on a color picked by its name. */
function LetterLogo({ name, isClosed }: LetterLogoProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        CARD_CLASSES.LOGO_BOX,
        pickLogoColorClass(name),
        'flex items-center justify-center font-semibold text-logo-letter-mobile text-surface md:text-logo-letter',
        isClosed && DIMMED,
      )}
    >
      {firstLetter(name)}
    </div>
  );
}

export { LetterLogo };
