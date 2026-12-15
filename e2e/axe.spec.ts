import { AxeBuilder } from '@axe-core/playwright';
import { expect, type Locator, type Page, test } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

interface PageState {
  name: string;
  path: string;
  /** Text that exists only once the state has rendered, so the scan never sees a skeleton or a dimmed list. */
  ready: (page: Page) => Locator;
}

const STATES: PageState[] = [
  {
    name: 'the list',
    path: '/',
    ready: (page) => page.getByRole('heading', { level: 1, name: 'Знайдено 35 вакансій' }),
  },
  {
    name: 'an empty result',
    path: '/?q=zzzzzz',
    ready: (page) => page.getByText('Нічого не знайдено'),
  },
  {
    name: 'a page past the last',
    path: '/?page=99',
    ready: (page) => page.getByText('Такої сторінки немає'),
  },
  {
    name: 'the details',
    path: '/vacancies/1',
    ready: (page) => page.getByRole('heading', { name: 'Опис вакансії' }),
  },
  {
    name: 'a vacancy that is not found',
    path: '/vacancies/999999',
    ready: (page) => page.getByText('Вакансію не знайдено'),
  },
  {
    name: 'an unknown route',
    path: '/no-such-page',
    ready: (page) => page.getByText('Сторінку не знайдено'),
  },
];

for (const state of STATES) {
  test(`${state.name} has no WCAG A or AA violations`, async ({ page }) => {
    await page.goto(state.path);
    await expect(state.ready(page)).toBeVisible();

    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();

    expect(results.violations).toEqual([]);
  });
}
