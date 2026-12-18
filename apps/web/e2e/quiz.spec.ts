import { expect, test } from '@playwright/test';
import { ANSWERS, answer } from './helpers';

test('complete the quiz, see results, open a breed', async ({ page }) => {
  await page.goto('/quiz');
  for (const [key, value] of Object.entries(ANSWERS)) await answer(page, key, value);

  await expect(page).toHaveURL(/\/results\?/);
  await expect(page.getByRole('heading', { level: 1, name: 'Your best matches' })).toBeVisible();
  const matches = page.locator('ol > li h2 a');
  await expect(matches).toHaveCount(3);

  const name = (await matches.first().textContent())!.trim();
  await matches.first().click();
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
});

test('asks for an answer before moving on', async ({ page }) => {
  await page.goto('/quiz');
  await page.getByRole('button', { name: 'Next question' }).click();
  await expect(page.getByText('Choose an answer to continue.')).toBeVisible();
  await expect(page.getByText('Question 1 of 10')).toBeVisible();
});

test('the quiz can be completed with the keyboard alone', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Keyboard navigation is a desktop check');
  await page.goto('/quiz');
  for (let i = 0; i < 10; i++) {
    // Focus the first radio of the group, select it with Space, then submit with Enter.
    if (i === 0) {
      await page.keyboard.press('Tab'); // skip link
      while (!(await page.evaluate(() => (document.activeElement as HTMLInputElement | null)?.type === 'radio'))) {
        await page.keyboard.press('Tab');
      }
    } else {
      await page.keyboard.press('Tab');
    }
    await page.keyboard.press('Space');
    await page.keyboard.press('Enter');
    if (i < 9) await expect(page.getByText(`Question ${i + 2} of 10`)).toBeVisible();
  }
  await expect(page).toHaveURL(/\/results\?/);
  await expect(page.getByRole('heading', { level: 1, name: 'Your best matches' })).toBeVisible();
});
