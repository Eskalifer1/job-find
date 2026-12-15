import { expect, test } from '@playwright/test';

import { COPY } from '@/shared/copy';

test('the next arrow opens page 2 with other cards and Back returns to page 1', async ({
  page,
}) => {
  await page.goto('/');
  const cardTitles = page.getByRole('article').getByRole('heading');
  await expect(cardTitles.first()).toBeVisible();
  const firstPageTitles = await cardTitles.allTextContents();

  await page.getByRole('link', { name: COPY.pagination.next }).click();

  await expect(page).toHaveURL(/[?&]page=2(&|$)/);
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await expect(cardTitles.first()).not.toHaveText(firstPageTitles[0] ?? '');
  expect(await cardTitles.allTextContents()).not.toEqual(firstPageTitles);

  await page.goBack();

  await expect(page).toHaveURL('/');
  await expect(cardTitles.first()).toHaveText(firstPageTitles[0] ?? '');
});
