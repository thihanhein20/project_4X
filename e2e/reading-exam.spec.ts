import { expect, test } from '@playwright/test';

import { createCandidate, startTest, waitForSave } from './helpers';

test.describe('reading exam', () => {
  test('a full test saves answers, survives a refresh and is marked on submission', async ({
    page,
  }) => {
    await createCandidate(page);
    await startTest(page, /Full test/);

    await expect(page.getByRole('timer', { name: 'Time remaining' })).toHaveText(
      /^(60:00|59:\d\d)$/,
    );

    // Passage 1: True/False/Not Given and summary completion.
    await page.getByRole('radiogroup', { name: 'Question 1' }).getByLabel('TRUE').check();
    await page.getByRole('textbox', { name: 'Question 8' }).fill('Heat');

    // Passage 2: matching headings, reached through the navigator; flag it for review.
    await page.getByRole('button', { name: 'Question 14', exact: true }).click();
    await page.getByRole('combobox', { name: 'Question 14' }).selectOption('iii');
    await page.getByRole('button', { name: 'Review 14' }).click();
    await waitForSave(page);

    await page.reload();
    await expect(page.getByRole('button', { name: 'Question 1, answered' })).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Question 14, answered, flagged for review' }),
    ).toBeVisible();
    await expect(
      page.getByRole('radiogroup', { name: 'Question 1' }).getByLabel('TRUE'),
    ).toBeChecked();
    await expect(page.getByRole('textbox', { name: 'Question 8' })).toHaveValue('Heat');

    const attemptUrl = page.url();
    await page.getByRole('button', { name: 'Submit', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: 'Submit your answers?' });
    await expect(dialog).toContainText('You have answered 3 of 40 questions');
    await expect(dialog).toContainText('1 is flagged for review');
    await dialog.getByRole('button', { name: 'Submit answers' }).click();

    await expect(page).toHaveURL(/\/results$/);
    await expect(page.getByTestId('raw-score')).toHaveText('3 / 40');
    await expect(page.getByTestId('band-score')).toHaveText('2.0');
    await expect(page.getByTestId('review-14')).toContainText('Correct');
    await expect(page.getByTestId('review-14')).toContainText('Flagged');
    await expect(page.getByTestId('review-2')).toContainText('No answer');

    // A submitted attempt cannot be reopened, and appears in the history.
    await page.goto(attemptUrl);
    await expect(page).toHaveURL(/\/results$/);
    await page.getByRole('link', { name: 'Dashboard' }).click();
    await expect(page.getByRole('row', { name: /3 \/ 40/ })).toBeVisible();
  });

  test('passage practice covers a single passage', async ({ page }) => {
    await createCandidate(page);
    await startTest(page, /2\. Reading the Ice/);

    await expect(page.getByRole('heading', { name: 'Reading the Ice' })).toBeVisible();
    await expect(page.getByRole('timer')).toHaveText(/^(20:00|19:\d\d)$/);
    await expect(page.getByRole('button', { name: /^Question \d+/ })).toHaveCount(13);

    await page.getByRole('textbox', { name: 'Question 26' }).fill('800,000');
    await waitForSave(page);
    await page.getByRole('button', { name: 'Submit', exact: true }).click();
    await page.getByRole('button', { name: 'Submit answers' }).click();

    await expect(page.getByTestId('raw-score')).toHaveText('1 / 13');
  });

  test('passage text can be highlighted and the highlight removed', async ({ page }) => {
    await createCandidate(page);
    await startTest(page, 'Untimed practice');
    await expect(page.getByText('Untimed', { exact: true })).toBeVisible();

    const paragraph = page.locator('[data-paragraph-index="0"]');
    await paragraph.selectText();
    await paragraph.dispatchEvent('mouseup');
    await page.getByRole('button', { name: 'Highlight', exact: true }).click();
    await expect(page.locator('mark')).toHaveCount(1);

    await page.reload();
    await expect(page.locator('mark')).toHaveCount(1);

    await page.locator('mark').click();
    await page.getByRole('button', { name: 'Remove highlight' }).click();
    await expect(page.locator('mark')).toHaveCount(0);
  });

  test('another candidate cannot open someone else’s attempt', async ({ page, browser }) => {
    await createCandidate(page);
    await startTest(page, /Full test/);
    const attemptUrl = page.url();

    const otherContext = await browser.newContext();
    const otherPage = await otherContext.newPage();
    await createCandidate(otherPage);
    await otherPage.goto(attemptUrl);
    await expect(otherPage.getByRole('heading', { name: 'Page not found' })).toBeVisible();
    await otherContext.close();
  });
});
