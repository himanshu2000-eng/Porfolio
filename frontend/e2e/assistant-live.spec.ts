import { expect, test } from '@playwright/test';

test('live assistant shares a streamed answer and inspector data', async ({ page }) => {
  test.skip(process.env['LIVE_AI_E2E'] !== '1', 'Requires a configured live backend');
  test.setTimeout(180_000);
  await page.goto('/');
  await page.getByRole('button', { name: 'Open Himanshu AI' }).click();
  await expect(page.getByRole('dialog', { name: 'Himanshu AI portfolio assistant' })).toBeVisible();
  await page.getByRole('textbox', { name: 'Question' }).fill('What are Himanshu’s backend skills?');
  await page.getByRole('button', { name: 'Ask assistant' }).click();
  await expect(page.getByRole('button', { name: 'Regenerate response' })).toBeVisible({
    timeout: 90_000,
  });
  await page.getByRole('link', { name: 'Full screen' }).click();
  await expect(page).toHaveURL(/\/lab\/assistant$/);
  await expect(
    page.getByRole('log', { name: 'Conversation' }).getByText('Himanshu AI'),
  ).toBeVisible();
  await page.getByRole('checkbox', { name: 'Show RAG inspector' }).check();
  await page.getByRole('textbox', { name: 'Question' }).fill('Which skills relate to APIs?');
  await page.getByRole('button', { name: 'Ask assistant' }).click();
  await expect(page.locator('details.chat__inspector').last()).toBeVisible({ timeout: 90_000 });
  await page.locator('details.chat__inspector').last().locator('summary').click();
  await expect(page.locator('details.chat__inspector').last()).toContainText('retrieved chunks');
});
