import { useId, useState } from 'react';

import { SALARY_FROM_MAX_DIGITS } from '@/api/vacancies/listParams';
import { COPY } from '@/shared/copy';

import { FIELD_CLASSES } from '../../../lib/fieldClasses';
import { FieldFrame } from '../FieldFrame';

const DIGIT = /\d/;
const INSERTED_INPUT_TYPES: ReadonlySet<string> = new Set(['insertFromPaste', 'insertFromDrop']);
// A separator and one or two digits that no digit follows: "25 000,50", "25000.5 грн". Three digits
// ("25.000") are a thousand separator, and the digits stay.
const FRACTION = /[.,]\d{1,2}(?!\d)/g;
const MINUS_BEFORE_FIRST_DIGIT = /^\D*[-\u2212]/;

interface SalaryEdit {
  digits: string;
  /** The index in the edited text of each digit, so the caret can follow them. */
  sources: number[];
}

/**
 * The fraction is looked for only before the caret, where an insertion ends: typing `.` inside
 * `2500` must not cut it. `null` for a negative or too long edit, which is rejected whole.
 */
function readSalaryEdit(text: string, caret: number, isInsertedText: boolean): SalaryEdit | null {
  if (MINUS_BEFORE_FIRST_DIGIT.test(text)) {
    return null;
  }

  const fraction = new Set<number>();

  if (isInsertedText) {
    for (const { 0: matched, index } of text.slice(0, caret).matchAll(FRACTION)) {
      for (let offset = 0; offset < matched.length; offset += 1) {
        fraction.add(index + offset);
      }
    }
  }

  const sources: number[] = [];

  for (let index = 0; index < text.length; index += 1) {
    if (DIGIT.test(text.charAt(index)) && !fraction.has(index)) {
      sources.push(index);
    }
  }
  // A lone zero is a real salary filter and stays.
  while (sources.length > 1 && text.charAt(sources[0] ?? 0) === '0') {
    sources.shift();
  }

  return sources.length > SALARY_FROM_MAX_DIGITS
    ? null
    : { digits: sources.map((index) => text.charAt(index)).join(''), sources };
}

interface SalaryFieldProps {
  initialDigits: string;
  resetNonce: number;
  /** Names the input so `FormData` carries the digits on submit. */
  name: string;
  className?: string | undefined;
}

function SalaryField({ initialDigits, resetNonce, name, className }: SalaryFieldProps) {
  const id = useId();
  const [digits, setDigits] = useState(initialDigits);
  const [seed, setSeed] = useState({ initialDigits, resetNonce });

  // During render, not in an effect: an effect would paint one frame of the old text, and the
  // field is never remounted, so focus and the caret stay.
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
          const caretInText = input.selectionStart ?? text.length;
          // A keyboard that inserts the clipboard as text reports no paste, but grows the box by
          // more than a key.
          const isInsertedText =
            text.length - digits.length > 1 ||
            (event.nativeEvent instanceof InputEvent &&
              INSERTED_INPUT_TYPES.has(event.nativeEvent.inputType));
          const edit = readSalaryEdit(text, caretInText, isInsertedText);

          if (edit) {
            setDigits(edit.digits);
          }

          if (edit?.digits === text) {
            return;
          }

          // React sets the kept value back after this handler, which sends the caret to the end;
          // set it again once that is done.
          const caret = edit
            ? edit.sources.filter((source) => source < caretInText).length
            : digits.length - (text.length - caretInText);

          queueMicrotask(() => input.setSelectionRange(caret, caret));
        }}
        className={FIELD_CLASSES.CONTROL}
      />
    </FieldFrame>
  );
}

export { SalaryField };
