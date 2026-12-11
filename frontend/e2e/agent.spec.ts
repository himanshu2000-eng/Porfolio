import { expect, test } from '@playwright/test';
import { resolve } from 'node:path';

const screenshotDir = resolve(__dirname, '../../docs/reports/screenshots');

test('manual tool inspection displays real validated trace and synthetic totals', async ({
  page,
}) => {
  await page.goto('/lab/agent');
  await expect(page.getByText('Manual tool inspection mode.')).toBeVisible();
  await expect(page.getByRole('option')).toHaveCount(8);
  await page.getByRole('button', { name: 'Execute selected tool' }).click();
  await expect(page.getByText('Manual tool execution')).toBeVisible();
  await expect(page.getByText('get_professional_profile', { exact: true }).last()).toBeVisible();
  await expect(page.getByText(/The approved profile lists/)).toBeVisible();

  await page.getByLabel('Allowed tool').selectOption('calculate_invoice_totals');
  await page.getByRole('button', { name: 'Execute selected tool' }).click();
  await expect(page.getByText(/subtotal ₹200.50, tax ₹36.09, total ₹236.59/)).toBeVisible();
  await expect(page.getByText(/"total": "236.59"/)).toBeVisible();
  await page.screenshot({
    path: resolve(screenshotDir, 'phase-10-agent-desktop.png'),
    fullPage: true,
    animations: 'disabled',
  });

  await page.getByLabel('Allowed tool').selectOption('get_public_github_summary');
  await page.getByRole('button', { name: 'Execute selected tool' }).click();
  await expect(
    page
      .getByText(
        /The verified public GitHub profile currently lists|Public GitHub repository data is temporarily unavailable/,
      )
      .last(),
  ).toBeVisible();
});

test('invalid arguments and unavailable provider have clear states', async ({ page }) => {
  await page.goto('/lab/agent');
  await page.getByLabel('Allowed tool').selectOption('calculate_invoice_totals');
  await page.getByLabel('Tool arguments · JSON object').fill('{invalid');
  await page.getByRole('button', { name: 'Execute selected tool' }).click();
  await expect(page.getByRole('alert')).toContainText('valid JSON');
  await page.getByLabel('Tool arguments · JSON object').fill('{"quantity": 1, "unit_price": "-1"}');
  await page.getByRole('button', { name: 'Execute selected tool' }).click();
  await expect(page.getByText('invalid_arguments')).toBeVisible();

  await page.getByRole('radio', { name: 'Ask the live agent' }).check();
  await page.getByRole('button', { name: 'Run agent' }).click();
  await expect(page.getByRole('alert')).toContainText('provider is unavailable');
});

test('agent page stacks on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/lab/agent');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
});
