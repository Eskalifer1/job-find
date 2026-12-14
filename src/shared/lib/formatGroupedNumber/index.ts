const WHITESPACE = /\s/g;
const UKRAINIAN_WHOLE_NUMBER = new Intl.NumberFormat('uk', { maximumFractionDigits: 0 });

/**
 * Writes a whole number with a plain space between thousands: `25000` becomes "25 000". `Intl`
 * groups with a no-break space, which is swapped for a plain one so the text matches the mock's.
 */
function formatGroupedNumber(value: number): string {
  return UKRAINIAN_WHOLE_NUMBER.format(value).replace(WHITESPACE, ' ');
}

export { formatGroupedNumber };
