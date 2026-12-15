import { expect, test } from '@playwright/test';

import { COPY } from '@/shared/copy';

test('a card opens its details and the back link returns to the same search', async ({ page }) => {
  await page.goto('/?q=react');
  await expect(page.getByRole('heading', { level: 1, name: COPY.list.count(2) })).toBeVisible();

  await page.getByRole('link', { name: 'React Native Developer' }).click();

  await expect(page).toHaveURL(/\/vacancies\/20$/);
  await expect(
    page.getByRole('heading', { level: 1, name: 'React Native Developer' }),
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: COPY.details.descriptionHeading })).toBeVisible();

  await page.getByRole('link', { name: COPY.nav.backToList }).click();

  await expect(page).toHaveURL('/?q=react');
  await expect(page.getByRole('heading', { level: 1, name: COPY.list.count(2) })).toBeVisible();
  await expect(page.getByRole('article')).toHaveCount(2);
});

test('the keyboard flow moves focus to the back link and returns it to the same card link', async ({
  page,
}) => {
  await page.goto('/?q=react');
  const cardLink = page.getByRole('link', { name: 'React Native Developer' });
  await expect(cardLink).toBeVisible();

  await cardLink.focus();
  await page.keyboard.press('Enter');

  const backLink = page.getByRole('link', { name: COPY.nav.backToList });
  await expect(page).toHaveURL(/\/vacancies\/20$/);
  await expect(backLink).toBeFocused();

  await page.keyboard.press('Enter');

  await expect(page).toHaveURL('/?q=react');
  await expect(page.getByRole('link', { name: 'React Native Developer' })).toBeFocused();
});

test('the tab title follows the list, the search and the vacancy', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(COPY.list.count(35));

  await page.goto('/?q=react');
  await expect(page).toHaveTitle(COPY.list.count(2));

  await page.getByRole('link', { name: 'React Native Developer' }).click();
  await expect(page).toHaveTitle('React Native Developer');
});
