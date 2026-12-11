import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';

const screenshotDir = resolve(__dirname, '../../docs/reports/screenshots');
mkdirSync(screenshotDir, { recursive: true });

for (const viewport of [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'tablet', width: 820, height: 1180 },
  { name: 'mobile', width: 390, height: 844 },
] as const) {
  test(`home layout at ${viewport.name} size`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Python Backend & Product Engineer.',
    );
    await expect(page.getByText('Himanshu Gondaliya', { exact: true }).first()).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Engineering across the product.' }),
    ).toBeVisible();
    await expect(page.getByRole('heading', { name: 'The layers behind a product.' })).toBeVisible();
    await expect(page.locator('app-project-card')).toHaveCount(3);
    await page.screenshot({
      path: resolve(screenshotDir, `phase-04-home-${viewport.name}.png`),
      fullPage: true,
      animations: 'disabled',
    });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(overflow).toBe(false);
  });
}

for (const viewport of [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'tablet', width: 820, height: 1180 },
] as const) {
  test(`lab layout at ${viewport.name} size`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto('/lab');
    await expect(page.locator('.lab-module')).toHaveCount(6);
    await page.screenshot({
      path: resolve(screenshotDir, `phase-04-lab-${viewport.name}.png`),
      fullPage: true,
      animations: 'disabled',
    });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(overflow).toBe(false);
  });
}

test('mobile navigation, dialog, search and keyboard focus', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();

  const toggle = page.getByRole('button', { name: 'Toggle navigation' });
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(toggle).toBeFocused();
  await toggle.click();
  await page
    .getByRole('navigation', { name: 'Mobile navigation' })
    .getByRole('link', { name: /Engineering Lab/ })
    .click();
  await expect(page).toHaveURL(/\/lab$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Systems you can');

  const about = page.getByRole('button', { name: 'How this lab works' });
  await about.click();
  await expect(page.getByRole('dialog', { name: 'A lab for clear demonstrations' })).toBeVisible();
  await page.screenshot({
    path: resolve(screenshotDir, 'phase-04-dialog-mobile.png'),
    animations: 'disabled',
  });
  await page.keyboard.press('Escape');
  await expect(
    page.getByRole('dialog', { name: 'A lab for clear demonstrations' }),
  ).not.toBeVisible();
  await expect(about).toBeFocused();

  const syntheticHelp = page.getByRole('button', { name: 'What does synthetic data mean?' });
  for (let step = 0; step < 5; step += 1) {
    if (await syntheticHelp.evaluate((element) => element === document.activeElement)) break;
    await page.keyboard.press('Tab');
  }
  await expect(syntheticHelp).toBeFocused();
  await expect(page.getByRole('tooltip')).toBeVisible();
  await page.getByRole('searchbox', { name: 'Find a module' }).fill('nothing matches');
  await expect(page.getByRole('heading', { name: 'No modules match' })).toBeVisible();
  await page.getByRole('searchbox', { name: 'Find a module' }).fill('WebSocket');
  await expect(page.locator('.lab-module')).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'Real-time channel' })).toBeVisible();

  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.getByRole('button', { name: 'Copy' }).click();
  await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('GET /api/v1/health');

  await page.getByText('Preview interface states').click();
  await expect(page.getByRole('status', { name: 'Loading preview' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Nothing to show yet' })).toBeVisible();

  await page.getByRole('searchbox', { name: 'Find a module' }).fill('');
  await page.screenshot({
    path: resolve(screenshotDir, 'phase-04-lab-mobile.png'),
    fullPage: true,
    animations: 'disabled',
  });
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  );
  expect(overflow).toBe(false);
});

test('skills filter and reduced motion preference', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('button', { name: 'DevOps and Deployment' }).click();
  await expect(page.getByText('Monitoring', { exact: true })).toBeVisible();
  await expect(
    page.locator('app-skill-explorer').getByText('FastAPI', { exact: true }),
  ).not.toBeVisible();
  const duration = await page
    .locator('app-home-page')
    .evaluate((element) => getComputedStyle(element).animationDuration);
  expect(Number(duration.replace('s', ''))).toBeLessThanOrEqual(0.001);
});

test('profile content, skill categories and unavailable resume', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('4 years of experience', { exact: false }).first()).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Python Developer' })).toBeVisible();
  await expect(page.getByText('Current · dates pending owner review')).toBeVisible();
  await expect(page.getByText('Keypress IT Service', { exact: false }).first()).toBeVisible();
  await expect(
    page.getByRole('group', { name: 'Explore technical skills' }).getByRole('button'),
  ).toHaveCount(8);
  const aiCategory = page.getByRole('button', { name: 'AI Engineering Demonstrations' });
  await aiCategory.click();
  await expect(aiCategory).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('Portfolio demo · planned').first()).toBeVisible();
  await page.getByRole('button', { name: 'Download Resume' }).click();
  await expect(page.getByRole('status')).toContainText('Resume download is unavailable');
  await page.getByRole('link', { name: 'Contact Me' }).click();
  await expect(page).toHaveURL(/#contact$/);
  await expect(
    page.getByRole('heading', { name: "Let's discuss the engineering work." }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Explore My Work' }).click();
  await expect(page).toHaveURL(/#work$/);
});
