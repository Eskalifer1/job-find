import { type PluralForms, selectPluralForm } from '@/shared/lib/selectPluralForm';

function formatCount(count: number, forms: PluralForms): string {
  return `${count} ${selectPluralForm(count, forms)}`;
}

export { formatCount };
