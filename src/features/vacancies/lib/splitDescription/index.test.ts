import { describe, expect, it } from 'vitest';

import { splitDescription } from '.';

describe('splitDescription', () => {
  it.each([
    ['one line', 'Шукаємо розробника', ['Шукаємо розробника']],
    ['lines split on \\n', 'a\nb', ['a', 'b']],
    ['blank lines dropped, text trimmed', 'a\n\n b\n', ['a', 'b']],
    ['lines of only spaces dropped', 'a\n   \n\t\nb', ['a', 'b']],
    ['Windows line ends', 'a\r\nb\r\n', ['a', 'b']],
    ['an empty text', '', []],
    [
      'markup kept as text',
      '<b>bold</b>\n<script>x()</script>',
      ['<b>bold</b>', '<script>x()</script>'],
    ],
  ])('%s', (_name, description, expected) => {
    expect(splitDescription(description)).toEqual(expected);
  });
});
