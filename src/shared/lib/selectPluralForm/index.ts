const UKRAINIAN_PLURAL_RULES = new Intl.PluralRules('uk');

/** The three noun forms Ukrainian counts with: 1 вакансію, 2 вакансії, 5 вакансій. */
interface PluralForms {
  one: string;
  few: string;
  many: string;
}

/**
 * Picks the noun form that follows `count` by the Ukrainian plural rules (`Intl.PluralRules`).
 * A fraction takes the `many` form.
 */
function selectPluralForm(count: number, forms: PluralForms): string {
  switch (UKRAINIAN_PLURAL_RULES.select(count)) {
    case 'one':
      return forms.one;
    case 'few':
      return forms.few;
    default:
      return forms.many;
  }
}

export type { PluralForms };
export { selectPluralForm };
