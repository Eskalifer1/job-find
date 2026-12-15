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
// A hyphen or a minus sign before any digit: the text is a negative number.
const MINUS_BEFORE_FIRST_DIGIT = /^\D*[-\u2212]/;

/** What the box should hold for an edit, and where in the edited text each of its digits came from. */
interface SalaryEdit {
  /** Digits only, no leading zeros, at most the limit. */
  digits: string;
  /** The index in the edited text of each digit in `digits`, so the caret can follow them. */
  sources: number[];
}

/**
 * What the box should hold for what it now contains: digits only, no leading zeros, an inserted
 * fraction dropped. The box never holds a separator, so any in `text` came from this edit. The
 * fraction is looked for only in what precedes the caret, where an insertion ends, so digits that
 * were already there are never part of it; a single typed character is never a fraction (typing
 * `.` inside `2500` must not cut it). `null` when the edit is negative or leaves more than the
 * limit, so it is rejected whole and the box keeps its value.
 * @param caret where the caret is after the edit
 * @param isInsertedText a paste or a drop, which can replace a selection of any length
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
 * The "Зарплата від" box: only digits are kept, without leading zeros or a pasted fraction, at most 7. It owns what is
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
          const caretInText = input.selectionStart ?? text.length;
          // A keyboard that inserts a clipboard as text reports no paste, but grows the box by more than a key.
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
            ? // Normalized: after the digits that were before it and are kept.
              edit.sources.filter((source) => source < caretInText).length
            : // Rejected: the text after the new caret is what followed the old one.
              digits.length - (text.length - caretInText);

          queueMicrotask(() => input.setSelectionRange(caret, caret));
        }}
        className={FIELD_CLASSES.CONTROL}
      />
    </FieldFrame>
  );
}

export { SalaryField };
