/** A line of text with a React key that stays unique when the text repeats. */
interface KeyedText {
  /** The text with its occurrence number, so a repeated text still has its own key. */
  key: string;
  text: string;
}

/**
 * Pairs each text with a key built from it and how many times it has appeared before it, for a
 * list the API may repeat from (tags, paragraphs); the lists never reorder, so the position is
 * stable too.
 */
function keyByOccurrence(texts: string[]): KeyedText[] {
  const seen = new Map<string, number>();

  return texts.map((text) => {
    const occurrence = seen.get(text) ?? 0;

    seen.set(text, occurrence + 1);

    return { key: `${text}#${occurrence}`, text };
  });
}

export type { KeyedText };
export { keyByOccurrence };
