const DIGITS_ONLY = /^\d+$/;

/** Only plain digits count, so `1e0`, `1.0`, `0x1`, a sign or a space are not numbers here. */
function readNonNegativeInt(raw: string | readonly string[] | null | undefined): number | null {
  if (typeof raw !== 'string' || !DIGITS_ONLY.test(raw)) {
    return null;
  }

  const value = Number(raw);

  return Number.isSafeInteger(value) ? value : null;
}

export { readNonNegativeInt };
