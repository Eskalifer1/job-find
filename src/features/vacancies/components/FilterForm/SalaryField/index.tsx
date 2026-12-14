import { useId, useState } from 'react';

import { SALARY_FROM_MAX_DIGITS } from '@/api/vacancies/listParams';
import { COPY } from '@/shared/copy';

import { FIELD_CLASSES } from '../../../lib/fieldClasses';
import { FieldFrame } from '../FieldFrame';

const NON_DIGITS = /\D/g;
// A zero followed by another digit; a lone zero is a real salary filter and stays.
const LEADING_ZEROS = /^0+(?=\d)/;

/**
 * What the box should hold for what it now contains: digits only, no leading zeros. `null` when
 * that is more than the limit, so the edit is rejected whole and the box keeps its value.
 */
function readSalaryEdit(text: string): string | null {
  const digits = text.replace(NON_DIGITS, '').replace(LEADING_ZEROS, '');

  return digits.length > SALARY_FROM_MAX_DIGITS ? null : digits;
}

function countDigits(text: string): number {
  return text.replace(NON_DIGITS, '').length;
}

/** Props of the salary field. */
interface SalaryFieldProps {
  /** The digits the URL holds, `''` for none: the box starts with them and takes them again whenever they change. */
  initialDigits: string;
  /** Changes when the filters are reset: the box takes `initialDigits` again even if they did not change. */
  resetNonce: number;
  /** The input's `name`, so the form's `FormData` carries the digits on submit. */
  name: string;
  className?: string | undefined;
}

/**
 * The "Зарплата від" box: only digits are kept, without leading zeros, at most 7. It owns what is
 * typed, and starts over when the URL's salary changes (Back, Forward, a submit) or on a reset;
 * nothing is applied until the form is submitted.
 */
function SalaryField({ initialDigits, resetNonce, name, className }: SalaryFieldProps) {
  const id = useId();
  const [digits, setDigits] = useState(initialDigits);
  const [seed, setSeed] = useState({ initialDigits, resetNonce });

  // During render, not in an effect: an effect would paint one frame of the old text, and the
  // field is never remounted, so focus and the caret stay. A write of another key leaves the draft alone.
  if (seed.initialDigits !== initialDigits || seed.resetNonce !== resetNonce) {
    setSeed({ initialDigits, resetNonce });
    setDigits(initialDigits);
  }

  return (
    <FieldFrame controlId={id} label={COPY.filters.salaryLabel} className={className}>
      <input
        id={id}
        name={name}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder={COPY.filters.salaryLabel}
        value={digits}
        onChange={(event) => {
          const input = event.target;
          const text = input.value;
          const edited = readSalaryEdit(text);
          const caretInText = input.selectionStart ?? text.length;

          if (edited != null) {
            setDigits(edited);
          }

          if (edited === text) {
            return;
          }

          // React sets the kept value back after this handler, which sends the caret to the end;
          // set it again once that is done.
          const caret =
            edited == null
              ? // Rejected: the text after the new caret is what followed the old one.
                digits.length - (text.length - caretInText)
              : // Normalized: after the same digits as before, less any leading zeros dropped.
                Math.max(
                  0,
                  countDigits(text.slice(0, caretInText)) - (countDigits(text) - edited.length),
                );

          queueMicrotask(() => input.setSelectionRange(caret, caret));
        }}
        className={FIELD_CLASSES.CONTROL}
      />
    </FieldFrame>
  );
}

export { SalaryField };
