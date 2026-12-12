import { expect, test } from '@playwright/test';
import { resolve } from 'node:path';

test('neon theme remains usable across routes and requested viewport widths', async ({ page }) => {
  test.setTimeout(180_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (/NG05\d\d|hydration/i.test(message.text()) && message.type() === 'error') {
      errors.push(message.text());
    }
  });
  const paths = [
    '/',
    '/lab',
    '/work',
    '/work/fuel-station-erp',
    '/work/cloakroom-communication-platform',
    '/work/cloakroom-flutter-mobile',
    '/lab/accounting',
    '/lab/realtime',
    '/lab/api',
    '/lab/assistant',
    '/lab/agent',
    '/github',
    '/connect',
  ];
  for (const width of [375, 390, 768, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of paths) {
      await page.goto(path);
      await expect(page.locator('main')).toBeVisible();
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
        .toBeLessThanOrEqual(width + 1);
      if (path === '/') {
        await page.screenshot({
          path: resolve(
            __dirname,
            `../../docs/reports/screenshots/phase-15-neon-home-${width}.png`,
          ),
          fullPage: true,
          animations: 'disabled',
        });
      }
    }
  }
  expect(errors).toEqual([]);
});
