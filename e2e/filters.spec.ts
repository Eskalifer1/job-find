import { expect, test } from '@playwright/test';

import { COPY } from '@/shared/copy';

test('search and city filters write the URL, survive a reload and reset', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: COPY.list.count(35) })).toBeVisible();

  await page.getByRole('searchbox', { name: COPY.filters.searchLabel }).fill('react');
  await expect(page).toHaveURL(/[?&]q=react(&|$)/);
  await expect(page.getByRole('heading', { level: 1, name: COPY.list.count(2) })).toBeVisible();

  await page
    .getByRole('combobox', { name: COPY.filters.cityLabel })
    .selectOption({ label: 'Львів' });
  await expect(page).toHaveURL(/[?&]city=2(&|$)/);
  await expect(page.getByRole('heading', { level: 1, name: COPY.list.count(1) })).toBeVisible();

  await page.reload();
  await expect(page).toHaveURL(/[?&]q=react(&|$)/);
  await expect(page).toHaveURL(/[?&]city=2(&|$)/);
  await expect(page.getByRole('searchbox', { name: COPY.filters.searchLabel })).toHaveValue(
    'react',
  );
  await expect(page.getByRole('combobox', { name: COPY.filters.cityLabel })).toHaveValue('2');
  await expect(page.getByRole('heading', { level: 1, name: COPY.list.count(1) })).toBeVisible();

  await page.getByRole('link', { name: COPY.list.resetFilters }).click();
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('heading', { level: 1, name: COPY.list.count(35) })).toBeVisible();
});
