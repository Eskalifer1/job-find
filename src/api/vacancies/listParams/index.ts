import { z } from 'zod';

import { FLAG_TRUE } from '@/api/client/toSearchParams';

/** The first page of the list; it is the default, so it is never written to a query string. */
const FIRST_PAGE = 1;
/** The value `remote` carries in a query string; the flag is absent when it is off. */
const REMOTE_FLAG = FLAG_TRUE;

const DIGITS_ONLY = /^\d+$/;

// Digits only, so `1e1`, `0x2`, ` 2` and `2.0` are not numbers; `z.int()` rejects unsafe values.
const wholeNumber = z.union([
  z.int(),
  z
    .string()
    .regex(DIGITS_ONLY)
    .transform((digits) => Number(digits))
    .pipe(z.int()),
]);

// An invalid value becomes `undefined`; `withoutUndefinedFields` then removes the key.
const droppedWhenInvalid = <TSchema extends z.ZodType>(schema: TSchema) =>
  schema.optional().catch(undefined);

// What a value keeps once `undefined` is excluded; `null` passes through untouched.
type Defined<TValue> = NonNullable<TValue> | (TValue & null);
type WithoutUndefined<TFields> = { [TKey in keyof TFields]?: Defined<TFields[TKey]> };

function withoutUndefinedFields<TFields extends Record<string, unknown>>(
  fields: TFields,
): WithoutUndefined<TFields> {
  const kept: WithoutUndefined<TFields> = {};

  for (const name in fields) {
    const value = fields[name];

    if (value !== undefined) {
      kept[name] = value;
    }
  }

  return kept;
}

/**
 * The filters and page of `GET /vacancies`, as code passes them (`{ page: 2, remote: true }`) or
 * as `Object.fromEntries(searchParams)` yields them (`{ page: '2', remote: '1' }`). Parsing gives
 * the canonical form: trimmed `q`, positive-integer `city`, non-negative `salaryFrom` (`0` is a
 * real filter that drops vacancies without a salary), `remote` only when on (`true` or `'1'`;
 * `false`, `'0'` and `'true'` are dropped), `page` only past 1.
 * An invalid or default value is absent from the result, not an error, and unknown keys are
 * stripped, so two inputs asking for the same list parse to equal objects.
 */
const vacancyListParamsSchema = z
  .object({
    q: droppedWhenInvalid(z.string().trim().min(1)),
    city: droppedWhenInvalid(wholeNumber.pipe(z.int().positive())),
    salaryFrom: droppedWhenInvalid(wholeNumber.pipe(z.int().nonnegative())),
    remote: droppedWhenInvalid(
      z
        .union([z.boolean(), z.string()])
        .pipe(z.literal([true, REMOTE_FLAG]))
        .transform((): true => true),
    ),
    page: droppedWhenInvalid(wholeNumber.pipe(z.int().min(FIRST_PAGE + 1))),
  })
  .transform(withoutUndefinedFields);

/** What a caller passes: every field optional, numbers and flags typed or as URL strings. */
type VacancyListInput = z.input<typeof vacancyListParamsSchema>;
/** The canonical params: an absent field is a missing key. */
type VacancyListParams = z.output<typeof vacancyListParamsSchema>;

export type { VacancyListInput, VacancyListParams };
export { FIRST_PAGE, REMOTE_FLAG, vacancyListParamsSchema };
