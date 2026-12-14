import { describe, expect, it } from 'vitest';

import { COPY } from '.';

describe('COPY.list.count', () => {
  it.each([
    [1, 'Знайдено 1 вакансію'],
    [2, 'Знайдено 2 вакансії'],
    [3, 'Знайдено 3 вакансії'],
    [4, 'Знайдено 4 вакансії'],
    [5, 'Знайдено 5 вакансій'],
    [11, 'Знайдено 11 вакансій'],
    [12, 'Знайдено 12 вакансій'],
    [14, 'Знайдено 14 вакансій'],
    [21, 'Знайдено 21 вакансію'],
    [22, 'Знайдено 22 вакансії'],
    [25, 'Знайдено 25 вакансій'],
    [101, 'Знайдено 101 вакансію'],
    [111, 'Знайдено 111 вакансій'],
  ])('reads %i as "%s"', (total, expected) => {
    expect(COPY.list.count(total)).toBe(expected);
  });
});

describe('COPY.date', () => {
  it.each([
    [1, '1 хвилину тому'],
    [3, '3 хвилини тому'],
    [15, '15 хвилин тому'],
  ])('minutes: %i', (minutes, expected) => {
    expect(COPY.date.minutesAgo(minutes)).toBe(expected);
  });

  it.each([
    [1, '1 годину тому'],
    [2, '2 години тому'],
    [11, '11 годин тому'],
  ])('hours: %i', (hours, expected) => {
    expect(COPY.date.hoursAgo(hours)).toBe(expected);
  });

  it.each([
    [2, '2 дні тому'],
    [5, '5 днів тому'],
    [7, '7 днів тому'],
  ])('days: %i', (days, expected) => {
    expect(COPY.date.daysAgo(days)).toBe(expected);
  });
});

describe('COPY.favorites.saveVacancy', () => {
  it('names the vacancy', () => {
    expect(COPY.favorites.saveVacancy('QA-інженер')).toBe('Зберегти вакансію «QA-інженер»');
  });
});
