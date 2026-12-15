const WHITESPACE = /\s/g;
const UKRAINIAN_WHOLE_NUMBER = new Intl.NumberFormat('uk', { maximumFractionDigits: 0 });

/** `Intl` groups with a no-break space; it becomes a plain one so the text matches the mock's. */
function formatGroupedNumber(value: number): string {
  return UKRAINIAN_WHOLE_NUMBER.format(value).replace(WHITESPACE, ' ');
}

export { formatGroupedNumber };
