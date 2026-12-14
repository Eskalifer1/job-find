import { type ClassValue, clsx } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// The `@theme` tokens of src/styles/index.css that tailwind-merge cannot guess: without them
// `text-card-title` reads as a text color and `rounded-card` as an unknown class.
const mergeClasses = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        'page-title',
        'card-title',
        'card-title-mobile',
        'card-body',
        'card-salary',
        'card-date',
        'badge',
        'logo-letter',
        'logo-letter-mobile',
        'logo-letter-details',
        'logo-letter-details-mobile',
        'details-title-mobile',
        'details-company',
        'details-label',
        'details-action',
        'details-heading',
        'details-body',
      ],
      radius: ['control', 'checkbox', 'logo', 'logo-lg', 'card', 'card-mobile'],
      container: ['page'],
    },
  },
});

/**
 * Combines class lists the way `clsx` reads them (strings, arrays, objects, falsy entries dropped),
 * then resolves conflicts so the later utility wins, whatever the `@theme` tokens are called.
 */
function cn(...inputs: ClassValue[]): string {
  return mergeClasses(clsx(inputs));
}

export { cn };
