import { cn } from '@/shared/lib/cn';

import { CARD_CLASSES } from '../../../../lib/cardClasses';

/** Props of the salary row. */
interface SalaryLineProps {
  /** The salary as one line, such as "25 000 – 35 000 грн". */
  text: string;
  /** A closed vacancy's salary is muted. */
  isClosed: boolean;
}

/** The card's salary row. */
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
