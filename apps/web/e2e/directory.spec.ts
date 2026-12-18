import { expect, test } from '@playwright/test';

test('filtering the directory narrows the list and writes the URL', async ({ page }) => {
  await page.goto('/breeds');
  await expect(page.getByText('All 28 breeds')).toBeVisible();

  await page.getByLabel('Low shedding').check();
  await expect(page).toHaveURL(/shedding=low/);
  await expect(page.getByText(/of 28 breeds match/)).toBeVisible();
  const count = await page.locator('main ul li h2').count();
  expect(count).toBeGreaterThan(0);
  expect(count).toBeLessThan(28);
});

test('a shared URL keeps its filters', async ({ page }) => {
  await page.goto('/breeds?size=small&shedding=low');
  await expect(page.getByLabel('Low shedding')).toBeChecked();
  await expect(page.getByLabel('Small', { exact: true })).toBeChecked();
  const names = await page.locator('main ul li h2').allTextContents();
  expect(names.length).toBeGreaterThan(0);
  expect(names).toContain('Miniature Poodle');
  expect(names).not.toContain('Labrador Retriever');
});

test('search finds a breed by name', async ({ page }) => {
  await page.goto('/breeds');
  await page.getByLabel('Search by name or origin').fill('kelpie');
  await expect(page).toHaveURL(/q=kelpie/);
  await expect(page.locator('main ul li h2')).toHaveText(['Australian Kelpie']);
});
