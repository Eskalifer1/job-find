import { describe, expect, it } from 'vitest';

import { hashString } from '.';

describe('hashString', () => {
  it('answers the same number for the same text', () => {
    expect(hashString('Техносфера')).toBe(hashString('Техносфера'));
  });

  it('tells different texts apart', () => {
    expect(hashString('Техносфера')).not.toBe(hashString('Технопарк'));
  });

  it.each(['', 'a', 'Карпатські Системи', 'x'.repeat(500)])(
    'answers a non-negative integer for "%s"',
    (text) => {
      const hash = hashString(text);

      expect(Number.isInteger(hash)).toBe(true);
      expect(hash).toBeGreaterThanOrEqual(0);
    },
  );
});
