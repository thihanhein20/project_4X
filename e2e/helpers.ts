import { expect, type Page } from '@playwright/test';

/** Creates a new candidate from the home page and returns their access code. */
export async function createCandidate(page: Page): Promise<string> {
  await page.goto('/');
  await page.getByRole('button', { name: 'Get my access code' }).click();
  const code = (await page.getByTestId('new-access-code').textContent())?.trim() ?? '';
  expect(code).toMatch(/^\w{4}-\w{4}-\w{4}$/);
  await page.getByRole('button', { name: /I have saved it/ }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  return code;
}

/** The test the end-to-end specs are written against; its questions and answers are known. */
export const E2E_TEST_SLUG = 'academic-practice-test-1';

/** Starts an attempt from the dashboard card of {@link E2E_TEST_SLUG}. */
export async function startTest(page: Page, button: RegExp | string): Promise<void> {
  await page.getByTestId(`test-${E2E_TEST_SLUG}`).getByRole('button', { name: button }).click();
  await expect(page).toHaveURL(/\/reading\/attempts\/[^/]+$/);
  await expect(page.getByRole('navigation', { name: 'Question navigation' })).toBeVisible();
}

export async function waitForSave(page: Page): Promise<void> {
  await expect(page.getByRole('status')).toHaveText('All answers saved', { timeout: 10_000 });
}
