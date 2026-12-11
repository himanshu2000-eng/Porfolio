import { expect, test } from '@playwright/test';

test('synthetic invoice, payment, journal and reset flow', async ({ page }) => {
  await page.goto('/lab/accounting');
  await expect(page.getByRole('heading', { name: 'Follow the money.' })).toBeVisible();
  await expect(page.getByRole('note')).toContainText('Educational demonstration');
  await expect(page.getByRole('table', { name: 'Trial balance' })).toBeVisible();

  await page.getByLabel('Amount (INR)').fill('10.10');
  await page.getByRole('button', { name: 'Create draft' }).click();
  const documents = page.getByRole('table', { name: 'Invoices and vendor bills' });
  await expect(documents).toContainText('draft');
  await documents.getByRole('button', { name: 'Confirm' }).click();
  await expect(documents).toContainText('unpaid');
  await expect(page.getByRole('table', { name: 'Generated journal entries' })).toContainText(
    'Accounts receivable',
  );

  await page.getByRole('textbox', { name: 'Payment allocation for invoice 1' }).fill('4.00');
  await page.getByRole('button', { name: 'Register payment' }).click();
  await expect(documents).toContainText('partially paid');
  await expect(documents).toContainText('₹6.10');
  await expect(page.getByRole('table', { name: 'Payment allocations' })).toContainText('₹4.00');
  await expect(page.getByRole('table', { name: 'Trial balance' }).locator('tfoot')).toContainText(
    '₹10.10',
  );
  await expect(page.getByRole('heading', { name: 'Inspect the last exchange' })).toBeVisible();

  await page.getByRole('button', { name: 'Load reconciliation' }).click();
  await expect(documents.locator('tbody tr')).toHaveCount(2);
  await expect(documents).toContainText('paid');
  await page.getByRole('button', { name: 'Reset demo' }).click();
  await expect(documents).toContainText('No documents yet');
});

test('mobile accounting page has no document overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/lab/accounting');
  await expect(page.getByRole('table', { name: 'Trial balance' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
});
