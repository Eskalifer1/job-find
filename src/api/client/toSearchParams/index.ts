/** The API's flag format: on is `1`, off is absent. */
const FLAG_TRUE = '1';

type SearchParamValue = string | number | true | undefined;

function toSearchParams(fields: Record<string, SearchParamValue>): URLSearchParams {
  const searchParams = new URLSearchParams();

  for (const [name, value] of Object.entries(fields)) {
    // A `0` is a real value, so absence is `== null`, not falsy.
    if (value != null) {
      searchParams.set(name, value === true ? FLAG_TRUE : String(value));
    }
  }

  return searchParams;
}

export type { SearchParamValue };
export { FLAG_TRUE, toSearchParams };
