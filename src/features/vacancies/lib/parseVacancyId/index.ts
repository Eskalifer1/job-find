const POSITIVE_INTEGER = /^[1-9]\d*$/;

/**
 * Reads the route's `:id` as a vacancy id.
 * @returns the id, or `null` for anything but a plain positive integer in the safe range: a
 * missing param, text, zero, a sign, a fraction, an exponent or leading zeros
 */
function parseVacancyId(raw: string | undefined): number | null {
  if (!raw || !POSITIVE_INTEGER.test(raw)) {
    return null;
  }

  const id = Number(raw);

  return Number.isSafeInteger(id) ? id : null;
}

export { parseVacancyId };
