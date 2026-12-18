import { expect, test } from '@playwright/test';
import { RESULTS_URL } from './helpers';

test('changing an answer re-ranks immediately and updates the URL', async ({ page }) => {
  await page.goto(RESULTS_URL);
  const top = page.locator('ol > li h2 a');
  await expect(top).toHaveCount(3);
  const before = await top.allTextContents();

  // Allergies "yes" restricts to low-shedding breeds; switching it off and wanting a large, active dog changes the list.
  await page.getByLabel(/dog allergies/i).selectOption('no');
  await page.getByLabel(/what size dog/i).selectOption('large');
  await expect(page).toHaveURL(/allergies=no/);
  await expect(page).toHaveURL(/size=large/);
  await expect.poll(async () => (await top.allTextContents()).join('|')).not.toBe(before.join('|'));
});

test('a broken results link offers the quiz instead of failing', async ({ page }) => {
  await page.goto('/results?home=castle');
  await expect(page.getByRole('heading', { name: 'No answers to match yet' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Start the quiz' }).last()).toBeVisible();
});
