import { expect, test } from '@playwright/test';

import { createCandidate } from './helpers';

test.describe('access codes', () => {
  test('a new candidate gets a code and can return with it', async ({ page }) => {
    const code = await createCandidate(page);
    await expect(page.getByText(code).first()).toBeVisible();

    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page).toHaveURL(/\/$/);

    await page.getByLabel('Access code').fill(code.toLowerCase().replaceAll('-', ' '));
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByText(code).first()).toBeVisible();
  });

  test('an unknown code is rejected', async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('Access code').fill('ZZZZ-ZZZZ-ZZZZ');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByText(/could not find that access code/)).toBeVisible();
  });

  test('pages that need a code redirect to the home page', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/$/);
  });
});
