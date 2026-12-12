const DIGITS_ONLY = /^\d+$/;

/**
 * Reads a non-negative integer from a path or query value: an id, a page, a salary floor. Only
 * plain digits count, so `1e0`, `1.0`, `0x1`, a sign or a space are not numbers here, nor is
 * anything past `Number.MAX_SAFE_INTEGER`.
 * @returns the integer, or `null` when the value is not one
 */
function readNonNegativeInt(raw: string | readonly string[] | null | undefined): number | null {
  if (typeof raw !== 'string' || !DIGITS_ONLY.test(raw)) {
    return null;
  }

  const value = Number(raw);

  return Number.isSafeInteger(value) ? value : null;
}

export { readNonNegativeInt };
