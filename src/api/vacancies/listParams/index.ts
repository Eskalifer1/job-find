import { z } from 'zod';

import { FLAG_TRUE } from '@/api/client/toSearchParams';

const FIRST_PAGE = 1;
const DIGITS_ONLY = /^\d+$/;

const SALARY_FROM_MAX_DIGITS = 7;
const SALARY_FROM_MAX = 10 ** SALARY_FROM_MAX_DIGITS - 1;

// Digits only: `1e1`, `0x2`, ` 2` and `2.0` are not numbers; `z.int()` rejects unsafe values.
const wholeNumber = z.union([
  z.int(),
  z
    .string()
    .regex(DIGITS_ONLY)
    .transform((digits) => Number(digits))
    .pipe(z.int()),
]);

// The API's data holds only `’` (U+2019), so any other typed apostrophe matches nothing.
const TYPED_APOSTROPHES = /['ʼ`´‘]/g;
const API_APOSTROPHE = '’';

const droppedWhenInvalid = <TSchema extends z.ZodType>(schema: TSchema) =>
  schema.optional().catch(undefined);

type WithoutAbsent<TFields> = { [TKey in keyof TFields]?: NonNullable<TFields[TKey]> };

// `exactOptionalPropertyTypes` rejects `{ q: undefined }` for an optional `q`, so the key goes.
function withoutAbsentFields<TFields extends Record<string, unknown>>(
  fields: TFields,
): WithoutAbsent<TFields> {
  const kept: WithoutAbsent<TFields> = {};

  for (const name in fields) {
    const value = fields[name];

    if (value != null) {
      kept[name] = value;
    }
  }

  return kept;
}

const vacancyFieldSchemas = {
  q: droppedWhenInvalid(
    z
      .string()
      .trim()
      .min(1)
      .transform((text) => text.replace(TYPED_APOSTROPHES, API_APOSTROPHE)),
  ),
  city: droppedWhenInvalid(wholeNumber.pipe(z.int().positive())),
  salaryFrom: droppedWhenInvalid(wholeNumber.pipe(z.int().min(0).max(SALARY_FROM_MAX))),
  remote: droppedWhenInvalid(
    z
      .union([z.boolean(), z.string()])
      .pipe(z.literal([true, FLAG_TRUE]))
      .transform((): true => true),
  ),
  page: droppedWhenInvalid(wholeNumber.pipe(z.int().min(FIRST_PAGE + 1))),
};

/**
 * An invalid or default value is absent, not an error, so equal lists parse to equal objects.
 * `salaryFrom` 0 is a real filter: it drops vacancies without a salary.
 */
const vacancyListParamsSchema = z.object(vacancyFieldSchemas).transform(withoutAbsentFields);

type VacancyListInput = z.input<typeof vacancyListParamsSchema>;
type VacancyListParams = z.output<typeof vacancyListParamsSchema>;

export type { VacancyListInput, VacancyListParams };
export { FIRST_PAGE, SALARY_FROM_MAX_DIGITS, vacancyFieldSchemas, vacancyListParamsSchema };
