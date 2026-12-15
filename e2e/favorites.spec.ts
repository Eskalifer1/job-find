import { expect, test } from '@playwright/test';

test('a vacancy saved on its card shows as saved in the details and can be removed there', async ({
  page,
}) => {
  await page.goto('/');
  const heart = page.getByRole('button', { name: 'Зберегти вакансію «Senior React Developer»' });
  await expect(heart).toHaveAttribute('aria-pressed', 'false');

  await heart.click();
  await expect(heart).toHaveAttribute('aria-pressed', 'true');

  await page.getByRole('link', { name: 'Senior React Developer' }).click();
  await expect(page).toHaveURL(/\/vacancies\/1$/);
  await page.getByRole('button', { name: 'Збережено' }).click();
  await expect(page.getByRole('button', { name: 'Зберегти', exact: true })).toBeVisible();

  await page.getByRole('link', { name: 'До списку вакансій' }).click();
  await expect(page).toHaveURL('/');
  await expect(
    page.getByRole('button', { name: 'Зберегти вакансію «Senior React Developer»' }),
  ).toHaveAttribute('aria-pressed', 'false');
});
