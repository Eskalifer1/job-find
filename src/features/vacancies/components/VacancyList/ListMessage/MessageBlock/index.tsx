import type { ReactNode } from 'react';

import { cn } from '@/shared/lib/cn';

import { CARD_CLASSES } from '../../../../lib/cardClasses';

/** Props of the message box. */
interface MessageBlockProps {
  children: ReactNode;
}

/** The card-shaped box a list message sits in, its lines and action centered. */
function MessageBlock({ children }: MessageBlockProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center gap-3 px-4 py-10 text-center',
        CARD_CLASSES.SURFACE,
      )}
    >
      {children}
    </div>
  );
}

export { MessageBlock };
