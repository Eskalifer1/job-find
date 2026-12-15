import { AxeBuilder } from '@axe-core/playwright';
import { expect, type Locator, type Page, test } from '@playwright/test';

import { COPY } from '@/shared/copy';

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
    ready: (page) => page.getByRole('heading', { level: 1, name: COPY.list.count(35) }),
  },
  {
    name: 'an empty result',
    path: '/?q=zzzzzz',
    ready: (page) => page.getByText(COPY.list.emptyTitle),
  },
  {
    name: 'a page past the last',
    path: '/?page=99',
    ready: (page) => page.getByText(COPY.list.pageOutOfRange),
  },
  {
    name: 'the details',
    path: '/vacancies/1',
    ready: (page) => page.getByRole('heading', { name: COPY.details.descriptionHeading }),
  },
  {
    name: 'a vacancy that is not found',
    path: '/vacancies/999999',
    ready: (page) => page.getByText(COPY.details.notFoundTitle),
  },
  {
    name: 'an unknown route',
    path: '/no-such-page',
    ready: (page) => page.getByText(COPY.notFound.title),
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
