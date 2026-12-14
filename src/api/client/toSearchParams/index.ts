/** What the API writes for a boolean flag that is on: `remote=1`. A flag that is off is absent. */
const FLAG_TRUE = '1';

/** A value a query string can carry; `true` is a flag, written as {@link FLAG_TRUE}. */
type SearchParamValue = string | number | true | undefined;

/**
 * Turns a flat object into the query string the API reads. Knows nothing about the endpoint:
 * the caller decides which fields exist and drops the ones it does not want sent.
 * `undefined` is skipped, a number is written in decimal, and `true` becomes `1` — the API's
 * flag format. Fields keep the object's key order.
 * @param fields flat; a `false` or empty value is the caller's to remove, not written here
 */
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
