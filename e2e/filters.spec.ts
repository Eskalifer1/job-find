import { expect, test } from '@playwright/test';

test('search and city filters write the URL, survive a reload and reset', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Знайдено 35 вакансій' })).toBeVisible();

  await page.getByRole('searchbox', { name: 'Посада або компанія' }).fill('react');
  await expect(page).toHaveURL(/[?&]q=react(&|$)/);
  await expect(page.getByRole('heading', { level: 1, name: 'Знайдено 2 вакансії' })).toBeVisible();

  await page.getByRole('combobox', { name: 'Місто' }).selectOption({ label: 'Львів' });
  await expect(page).toHaveURL(/[?&]city=2(&|$)/);
  await expect(page.getByRole('heading', { level: 1, name: 'Знайдено 1 вакансію' })).toBeVisible();

  await page.reload();
  await expect(page).toHaveURL(/[?&]q=react(&|$)/);
  await expect(page).toHaveURL(/[?&]city=2(&|$)/);
  await expect(page.getByRole('searchbox', { name: 'Посада або компанія' })).toHaveValue('react');
  await expect(page.getByRole('combobox', { name: 'Місто' })).toHaveValue('2');
  await expect(page.getByRole('heading', { level: 1, name: 'Знайдено 1 вакансію' })).toBeVisible();

  await page.getByRole('link', { name: 'Скинути фільтри' }).click();
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Знайдено 35 вакансій' })).toBeVisible();
});
