import { z } from 'zod';

import { FLAG_TRUE } from '@/api/client/toSearchParams';

/** The first page of the list; it is the default, so it is never written to a query string. */
const FIRST_PAGE = 1;
const DIGITS_ONLY = /^\d+$/;

/** The most digits a salary filter holds; the filter form's field and the schema both stop here. */
const SALARY_FROM_MAX_DIGITS = 7;
// 9 999 999: far past any real salary, and the largest number the field can show.
const SALARY_FROM_MAX = 10 ** SALARY_FROM_MAX_DIGITS - 1;

// Digits only, so `1e1`, `0x2`, ` 2` and `2.0` are not numbers; `z.int()` rejects unsafe values.
const wholeNumber = z.union([
  z.int(),
  z
    .string()
    .regex(DIGITS_ONLY)
    .transform((digits) => Number(digits))
    .pipe(z.int()),
]);

// The API's data holds only `’` (U+2019), so every other apostrophe a keyboard types matches nothing.
const TYPED_APOSTROPHES = /['ʼ`´‘]/g;
const API_APOSTROPHE = '’';

// An invalid value becomes `undefined`; `withoutAbsentFields` then removes the key.
const droppedWhenInvalid = <TSchema extends z.ZodType>(schema: TSchema) =>
  schema.optional().catch(undefined);

/** The fields with their absent (`undefined`, `null`) values removed, so each key is optional. */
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

/**
 * One schema per field of {@link vacancyListParamsSchema}, for a reader that parses a key on its
 * own (the URL's parsers). Each takes the URL's text or the typed value and returns the
 * canonical one, or `undefined` for an invalid or default value; none throws.
 */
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
 * The filters and page of `GET /vacancies`, as code passes them (`{ page: 2, remote: true }`) or
 * as `Object.fromEntries(searchParams)` yields them (`{ page: '2', remote: '1' }`). Parsing gives
 * the canonical form: trimmed `q` with every typed apostrophe (`'`, `ʼ`, `` ` ``, `´`, `‘`) as the `’` the API's data holds, positive-integer `city`, `salaryFrom` from 0 to 9 999 999 (`0` is a
 * real filter that drops vacancies without a salary), `remote` only when on (`true` or `'1'`;
 * `false`, `'0'` and `'true'` are dropped), `page` only past 1.
 * An invalid or default value is absent from the result, not an error, and unknown keys are
 * stripped, so two inputs asking for the same list parse to equal objects.
 */
const vacancyListParamsSchema = z.object(vacancyFieldSchemas).transform(withoutAbsentFields);

/** What a caller passes: every field optional, numbers and flags typed or as URL strings. */
type VacancyListInput = z.input<typeof vacancyListParamsSchema>;
/** The canonical params: an absent field is a missing key. */
type VacancyListParams = z.output<typeof vacancyListParamsSchema>;

export type { VacancyListInput, VacancyListParams };
export { FIRST_PAGE, SALARY_FROM_MAX_DIGITS, vacancyFieldSchemas, vacancyListParamsSchema };
