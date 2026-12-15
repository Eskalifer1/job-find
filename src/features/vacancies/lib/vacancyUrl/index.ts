import {
  createLoader,
  createParser,
  createSerializer,
  type inferParserType,
  parseAsString,
} from 'nuqs';
import type { z } from 'zod';

import type { City } from '@/api/cities/citySchema';
import { FLAG_TRUE } from '@/api/client/toSearchParams';
import {
  FIRST_PAGE,
  type VacancyListParams,
  vacancyFieldSchemas,
  vacancyListParamsSchema,
} from '@/api/vacancies/listParams';

import { hasCity } from '../hasCity';

/**
 * A numeric key whose text means what its Zod field schema says; an invalid value is `null` and
 * the URL stays untouched. Not `parseAsInteger`: `parseInt` accepts `2abc` and `-1`.
 */
function parseAsNumberField(schema: z.ZodType<number | undefined>) {
  return createParser({ parse: (text) => schema.parse(text) ?? null, serialize: String });
}

const parseAsRemoteFlag = createParser<true>({
  parse: (text) => vacancyFieldSchemas.remote.parse(text) ?? null,
  serialize: () => FLAG_TRUE,
});

/** `q` is the raw text, so a typed trailing space survives. */
const VACANCY_URL_PARSERS = {
  q: parseAsString.withDefault(''),
  city: parseAsNumberField(vacancyFieldSchemas.city),
  salaryFrom: parseAsNumberField(vacancyFieldSchemas.salaryFrom),
  remote: parseAsRemoteFlag,
  page: parseAsNumberField(vacancyFieldSchemas.page),
};

type VacancyUrlValues = inferParserType<typeof VACANCY_URL_PARSERS>;

const loadVacancyUrl = createLoader(VACANCY_URL_PARSERS);

const serializeVacancyUrl = createSerializer(VACANCY_URL_PARSERS);

function toPageSearch(searchParams: URLSearchParams, page: number): string {
  return serializeVacancyUrl(searchParams, { page: page === FIRST_PAGE ? null : page });
}

function withKnownCity(values: VacancyUrlValues, cities?: City[]): VacancyUrlValues {
  const isUnknownCity = values.city != null && cities != null && !hasCity(cities, values.city);

  return isUnknownCity ? { ...values, city: null } : values;
}

function toVacancyListParams(values: VacancyUrlValues): VacancyListParams {
  return vacancyListParamsSchema.parse(values);
}

export type { VacancyUrlValues };
export { loadVacancyUrl, toPageSearch, toVacancyListParams, VACANCY_URL_PARSERS, withKnownCity };
