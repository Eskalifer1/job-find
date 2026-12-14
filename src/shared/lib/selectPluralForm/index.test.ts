import { describe, expect, it } from 'vitest';

import { selectPluralForm } from '.';

const FORMS = { one: 'вакансію', few: 'вакансії', many: 'вакансій' };

describe('selectPluralForm', () => {
  it.each([
    [1, 'вакансію'],
    [2, 'вакансії'],
    [4, 'вакансії'],
    [5, 'вакансій'],
    [11, 'вакансій'],
    [12, 'вакансій'],
    [14, 'вакансій'],
    [21, 'вакансію'],
    [22, 'вакансії'],
    [25, 'вакансій'],
    [101, 'вакансію'],
    [111, 'вакансій'],
    [0, 'вакансій'],
  ])('picks the Ukrainian form for %i', (count, expected) => {
    expect(selectPluralForm(count, FORMS)).toBe(expected);
  });

  it('falls back to the many form for a fraction', () => {
    expect(selectPluralForm(1.5, FORMS)).toBe('вакансій');
  });
});
