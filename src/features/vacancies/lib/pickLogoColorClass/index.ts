import { hashString } from '@/shared/lib/hashString';

/** One literal class per `--color-logo-N` token, so Tailwind finds each in the source. */
const LOGO_COLOR_CLASSES = [
  'bg-logo-1',
  'bg-logo-2',
  'bg-logo-3',
  'bg-logo-4',
  'bg-logo-5',
  'bg-logo-6',
] as const;

/** One of the six `bg-logo-N` classes. */
type LogoColorClass = (typeof LOGO_COLOR_CLASSES)[number];

/**
 * The background class of a company's letter logo, picked by a stable hash of its name, so the
 * same company is the same color on every card and every visit.
 */
function pickLogoColorClass(companyName: string): LogoColorClass {
  const index = hashString(companyName) % LOGO_COLOR_CLASSES.length;

  return LOGO_COLOR_CLASSES[index] ?? LOGO_COLOR_CLASSES[0];
}

export { LOGO_COLOR_CLASSES, pickLogoColorClass };
