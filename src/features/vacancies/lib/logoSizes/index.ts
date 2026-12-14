import { CARD_CLASSES } from '../cardClasses';

/** Where a company logo is drawn. */
type LogoSize = 'card' | 'details';

/** What one logo size is made of. */
interface LogoSizeSpec {
  /** The box's size and radius, border included, so a letter and an image line up. */
  box: string;
  /** The letter's type step, for a logo with no image. */
  letter: string;
  /** Pixel side of the largest box, for the image's `width` and `height`; CSS shrinks it below `md:`. */
  imagePx: number;
}

/** The two sizes of the mock: the card's 48 / 56px and the details header's 56 / 72px. */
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
