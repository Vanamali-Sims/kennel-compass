import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { RESULTS_URL } from './helpers';

const PAGES = [
  '/',
  '/quiz',
  RESULTS_URL,
  '/breeds',
  '/breeds?shedding=low',
  '/breeds/border-collie',
  '/compare?breeds=border-collie,australian-kelpie,whippet',
  '/about',
  '/does-not-exist',
];

for (const path of PAGES) {
  test(`no axe violations (WCAG 2.2 A/AA): ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    const summary = results.violations.map((v) => `${v.id} (${v.nodes.length}): ${v.help}`);
    expect(summary).toEqual([]);
  });
}
