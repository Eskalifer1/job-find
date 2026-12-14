import { type PluralForms, selectPluralForm } from '@/shared/lib/selectPluralForm';

/** A count with the noun in the form it takes: `formatCount(3, forms)` is "3 вакансії". */
function formatCount(count: number, forms: PluralForms): string {
  return `${count} ${selectPluralForm(count, forms)}`;
}

export { formatCount };
