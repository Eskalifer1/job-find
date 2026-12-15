import { expect, test } from '@playwright/test';

test('a card opens its details and the back link returns to the same search', async ({ page }) => {
  await page.goto('/?q=react');
  await expect(page.getByRole('heading', { level: 1, name: 'Знайдено 2 вакансії' })).toBeVisible();

  await page.getByRole('link', { name: 'React Native Developer' }).click();

  await expect(page).toHaveURL(/\/vacancies\/20$/);
  await expect(
    page.getByRole('heading', { level: 1, name: 'React Native Developer' }),
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Опис вакансії' })).toBeVisible();

  await page.getByRole('link', { name: 'До списку вакансій' }).click();

  await expect(page).toHaveURL('/?q=react');
  await expect(page.getByRole('heading', { level: 1, name: 'Знайдено 2 вакансії' })).toBeVisible();
  await expect(page.getByRole('article')).toHaveCount(2);
});
