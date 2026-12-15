interface KeyedText {
  key: string;
  text: string;
}

/** The API may repeat a text (tags, paragraphs), so the key counts occurrences. */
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
