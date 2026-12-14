/**
 * Splits a vacancy description into paragraphs: one per line of the API's `\n`-separated text,
 * trimmed, with blank lines dropped. Returns text only; the caller renders it as text, never HTML.
 */
function splitDescription(description: string): string[] {
  return description
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export { splitDescription };
