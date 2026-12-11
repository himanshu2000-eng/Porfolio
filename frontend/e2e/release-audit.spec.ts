import { expect, test } from '@playwright/test';
import { resolve } from 'node:path';

const screenshotDir = resolve(__dirname, '../../docs/reports/screenshots');

test('release visual review at desktop, tablet and mobile widths', async ({ page }) => {
  for (const view of [
    { name: 'home-desktop', path: '/', width: 1440, height: 900 },
    { name: 'lab-tablet', path: '/lab', width: 820, height: 1180 },
    {
      name: 'architecture-mobile',
      path: '/work/fuel-station-erp',
      width: 390,
      height: 844,
    },
  ]) {
    await page.setViewportSize({ width: view.width, height: view.height });
    await page.goto(view.path);
    await expect(page.locator('main')).toBeVisible();
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(view.width + 1);
    await page.screenshot({
      path: resolve(screenshotDir, `phase-12-${view.name}.png`),
      animations: 'disabled',
      fullPage: true,
    });
  }
});
