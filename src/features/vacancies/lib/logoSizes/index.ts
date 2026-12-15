import { CARD_CLASSES } from '../cardClasses';

type LogoSize = 'card' | 'details';

interface LogoSizeSpec {
  box: string;
  letter: string;
  /** Side of the largest box, for the image's `width` and `height`; CSS shrinks it below `md:`. */
  imagePx: number;
}

const LOGO_SIZES = {
  card: {
    box: CARD_CLASSES.LOGO_BOX,
    letter: 'text-logo-letter-mobile md:text-logo-letter',
    imagePx: 56,
  },
  details: {
    box: 'size-14 shrink-0 rounded-logo-lg md:size-18',
    letter: 'text-logo-letter-details-mobile md:text-logo-letter-details',
    imagePx: 72,
  },
} as const satisfies Record<LogoSize, LogoSizeSpec>;

export type { LogoSize };
export { LOGO_SIZES };
