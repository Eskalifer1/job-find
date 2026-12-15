import { cn } from '@/shared/lib/cn';

import { CARD_CLASSES } from '../../../../lib/cardClasses';

interface SalaryLineProps {
  text: string;
  isClosed: boolean;
}

function SalaryLine({ text, isClosed }: SalaryLineProps) {
  return (
    <p
      className={cn(
        'col-span-full row-start-5 mt-3 whitespace-nowrap font-semibold text-card-salary text-ink md:mt-0',
        isClosed && CARD_CLASSES.CLOSED_TEXT,
      )}
    >
      {text}
    </p>
  );
}

export { SalaryLine };
