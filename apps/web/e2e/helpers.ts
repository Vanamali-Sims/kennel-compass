import type { Page } from '@playwright/test';

/** A complete, valid answer set, in question order. */
export const ANSWERS: Record<string, string> = {
  home: 'apartment',
  activity: 'from30to60',
  experience: 'firstDog',
  allergies: 'yes',
  kids: 'older',
  otherPets: 'none',
  grooming: 'daily',
  size: 'small',
  alone: 'from4to8',
  priority: 'noPreference',
};

export const RESULTS_URL = `/results?${new URLSearchParams(ANSWERS).toString()}`;

/** Answer the current question by clicking the option with this value, then continue. */
export async function answer(page: Page, key: string, value: string) {
  await page.locator(`input[name="${key}"][value="${value}"]`).check();
  await page.getByRole('button', { name: /next question|see my matches/i }).click();
}
