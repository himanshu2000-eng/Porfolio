import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';

const screenshotDir = resolve(__dirname, '../../docs/reports/screenshots');
mkdirSync(screenshotDir, { recursive: true });

const endpoint = (page: import('@playwright/test').Page, name: string) =>
  page
    .getByRole('navigation', { name: 'API endpoint explorer' })
    .getByRole('button', { name: new RegExp(name) });

const execute = async (page: import('@playwright/test').Page, status: number) => {
  await page.getByRole('button', { name: 'Execute request' }).click();
  await expect(page.locator('.api-lab__status')).toContainText(String(status));
};

test('real API explorer, validation and accounting workflow', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/lab/api');
  await expect(
    page.getByRole('heading', { name: 'Make the request. Inspect the system.' }),
  ).toBeVisible();
  await expect(page.getByText('Portfolio demonstration API')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open JSON' })).toHaveAttribute(
    'href',
    '/api/v1/playground/openapi.json',
  );

  await execute(page, 200);
  const response = page.locator('.api-lab__workspace section').nth(1);
  await expect(response).toContainText('"status": "ok"');
  await expect(response).toContainText('x-request-id');
  await expect(response).toContainText('Measured execution:');
  await expect(page.locator('.api-lab__workspace section').nth(2)).toContainText('curl');
  await expect(page.locator('.api-lab__workspace section').nth(2)).toContainText('GET');
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.getByRole('button', { name: 'Copy cURL' }).click();
  await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('/api/v1/health');

  await endpoint(page, 'Pagination').click();
  await page.getByLabel('Example request preset').selectOption('Filter accounting');
  await execute(page, 200);
  await expect(response).toContainText('"total": 6');
  await expect(response).toContainText('"category": "accounting"');

  await page.getByLabel('HTTP method').selectOption('POST');
  await expect(page.getByRole('heading', { name: 'Request validation' })).toBeVisible();
  await page.getByLabel('Example request preset').selectOption('Invalid quantity');
  await execute(page, 422);
  await expect(response).toContainText('validation_error');

  await endpoint(page, 'Standard error').click();
  await execute(page, 404);
  await expect(response).toContainText('Synthetic record not found');

  await endpoint(page, 'Start accounting session').click();
  await execute(page, 200);
  await endpoint(page, 'Create draft invoice').click();
  await execute(page, 200);
  await expect(response).toContainText('"state": "draft"');
  await endpoint(page, 'Confirm invoice').click();
  await execute(page, 200);
  await expect(response).toContainText('"state": "confirmed"');
  await endpoint(page, 'Register payment').click();
  await execute(page, 200);
  await expect(response).toContainText('"payment_status": "partially paid"');
  await endpoint(page, 'Inspect journal').click();
  await execute(page, 200);
  await expect(response).toContainText('"debit_total": "100.00"');
  await expect(response).toContainText('"credit_total": "100.00"');
  await expect(page.locator('.api-lab__workspace section').nth(2)).toContainText(
    'demo-cookies.txt',
  );
  await page.screenshot({
    path: resolve(screenshotDir, 'phase-08-api-playground-desktop.png'),
    fullPage: true,
    animations: 'disabled',
  });
});

test('invalid headers and unavailable backend have useful states', async ({ page }) => {
  await page.goto('/lab/api');
  await page.getByLabel('Request headers · JSON').fill('{"Authorization":"secret"}');
  await page.getByRole('button', { name: 'Execute request' }).click();
  await expect(page.getByRole('alert')).toContainText('not allowed');

  await page.route('**/api/v1/**', (route) => route.abort());
  await page.reload();
  await expect(
    page.getByText('The schema is unavailable while the backend is offline.'),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Execute request' }).click();
  await expect(page.getByRole('alert')).toContainText('backend is unavailable');
});

test('mobile API playground avoids document overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/lab/api');
  await expect(page.getByRole('heading', { name: 'Endpoints' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
});
