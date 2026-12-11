import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';

const screenshotDir = resolve(__dirname, '../../docs/reports/screenshots');
mkdirSync(screenshotDir, { recursive: true });

test('two live clients exchange messages, receipts, typing and presence', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/lab/realtime');
  const a = page.locator('.realtime__client').first();
  const b = page.locator('.realtime__client').last();
  await expect(a.locator('.realtime__connection')).toHaveText('online');
  await expect(b.locator('.realtime__connection')).toHaveText('online');
  await expect(a).toContainText('Peer: online');
  await expect(a).toContainText('Measured ping RTT:');
  await expect(a).not.toContainText('Measured ping RTT: waiting');

  await a.getByRole('button', { name: 'Send from A' }).click();
  await expect(a.locator('.realtime__message')).toHaveCount(1);
  await expect(b.locator('.realtime__message')).toHaveCount(1);
  await expect(a.locator('.realtime__message')).toContainText('Delivered');
  await b.getByRole('button', { name: 'Mark read' }).click();
  await expect(a.locator('.realtime__message')).toContainText('Read');
  await expect(a).not.toContainText('Measured message echo RTT: waiting');

  await b.getByRole('button', { name: 'Show typing' }).click();
  await expect(a.getByText('Peer is typing…')).toBeVisible();
  await expect(a.getByText('Peer is typing…')).toBeHidden();

  await b.getByRole('button', { name: 'Simulate connection loss' }).click();
  await expect(b.locator('.realtime__connection')).toHaveText('offline');
  await expect(a).toContainText('Peer: offline');
  await b.getByRole('button', { name: 'Reconnect B' }).click();
  await expect(b.locator('.realtime__connection')).toHaveText('online');
  await expect(a).toContainText('Peer: online');
  await expect(b.locator('.realtime__message')).toHaveCount(1);
  await b.getByRole('button', { name: 'Send from B' }).click();
  await expect(a.locator('.realtime__message')).toHaveCount(2);
  await expect(b.locator('.realtime__message')).toHaveCount(2);
  await expect(b).not.toContainText('Measured message echo RTT: waiting');
  await expect(page.locator('.realtime__log')).toContainText('"type": "receipt"');
  await page.screenshot({
    path: resolve(screenshotDir, 'phase-07-realtime-desktop.png'),
    fullPage: true,
    animations: 'disabled',
  });
  await a.getByRole('button', { name: 'Simulate connection loss' }).click();
  await b.getByRole('button', { name: 'Simulate connection loss' }).click();
  await expect(page.locator('.realtime__connection[data-state="offline"]')).toHaveCount(2);
});

test('mobile live clients stack without page overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/lab/realtime');
  await expect(page.locator('.realtime__connection[data-state="online"]')).toHaveCount(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
});
