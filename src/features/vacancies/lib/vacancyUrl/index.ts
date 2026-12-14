import { createLoader, createParser, type inferParserType, parseAsString } from 'nuqs';
import type { z } from 'zod';

import type { City } from '@/api/cities/citySchema';
import { FLAG_TRUE } from '@/api/client/toSearchParams';
import {
  type VacancyListParams,
  vacancyFieldSchemas,
  vacancyListParamsSchema,
} from '@/api/vacancies/listParams';

import { hasCity } from '../hasCity';

/**
 * A numeric key whose text means what its Zod field schema says; a value the schema drops is
 * `null` and stays in the URL untouched (nuqs never writes on read). Not `parseAsInteger`:
 * `parseInt` accepts `2abc` and `-1`.
 */
function parseAsNumberField(schema: z.ZodType<number | undefined>) {
  return createParser({ parse: (text) => schema.parse(text) ?? null, serialize: String });
}

/** The remote key: on only as the API's flag `1`, written back as `1`. */
const parseAsRemoteFlag = createParser<true>({
  parse: (text) => vacancyFieldSchemas.remote.parse(text) ?? null,
  serialize: () => FLAG_TRUE,
});

/**
 * The list's query params as nuqs reads and writes them. `q` and `page` are the raw text (a typed
 * trailing space survives; a page is put back as spelled); the other keys are typed values, or
 * `null` when absent or invalid.
 */
const VACANCY_URL_PARSERS = {
  q: parseAsString.withDefault(''),
  city: parseAsNumberField(vacancyFieldSchemas.city),
  salaryFrom: parseAsNumberField(vacancyFieldSchemas.salaryFrom),
  remote: parseAsRemoteFlag,
  // Raw text: the filters only drop a page or put back one a pending write would drop, and putting
  // it back must spell it as the URL does (`0002`, `abc`). `toVacancyListParams` parses it.
  // A replace, so a page drop that lands apart from its `q` write (the two debounce apart) adds no entry.
  // A write that changes only `page` (pagination) must pass `history: 'push'`.
  page: parseAsString.withOptions({ history: 'replace' }),
};

/** The list's keys as read from a URL: `q` and `page` as spelled, the rest typed or `null`. */
type VacancyUrlValues = inferParserType<typeof VACANCY_URL_PARSERS>;

/** Reads the list's keys from a query string; an invalid value is `null`, and the URL is never rewritten. */
const loadVacancyUrl = createLoader(VACANCY_URL_PARSERS);

/**
 * The values with a `city` the loaded cities lack set to `null`: the one rule both readers
 * share for an id that needs data to be checked.
 * @param cities the loaded cities; `undefined` before they load, when `city` is kept as given
 */
function withKnownCity(values: VacancyUrlValues, cities?: City[]): VacancyUrlValues {
  const isUnknownCity = values.city != null && cities != null && !hasCity(cities, values.city);

  return isUnknownCity ? { ...values, city: null } : values;
}

/** The request's params for the values: `q` trimmed, `page` parsed, an absent, invalid or default value missing. */
function toVacancyListParams(values: VacancyUrlValues): VacancyListParams {
  return vacancyListParamsSchema.parse(values);
}

export type { VacancyUrlValues };
export { loadVacancyUrl, toVacancyListParams, VACANCY_URL_PARSERS, withKnownCity };
