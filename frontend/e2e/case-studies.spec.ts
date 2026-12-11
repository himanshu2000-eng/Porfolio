import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';

const screenshotDir = resolve(__dirname, '../../docs/reports/screenshots');
mkdirSync(screenshotDir, { recursive: true });

const studies = [
  { slug: 'fuel-station-erp', name: 'Fuel Station ERP', topics: 10 },
  { slug: 'cloakroom-communication-platform', name: 'Cloakroom Communication Platform', topics: 9 },
  { slug: 'cloakroom-flutter-mobile', name: 'Cloakroom Flutter Mobile', topics: 8 },
] as const;

test('project index filters by domain and navigates', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/work');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Engineering case studies.');
  await expect(page.locator('app-project-card')).toHaveCount(3);
  await page.screenshot({
    path: resolve(screenshotDir, 'phase-04-index-desktop.png'),
    fullPage: true,
    animations: 'disabled',
  });

  const mobile = page.getByRole('button', { name: 'Mobile engineering' });
  await mobile.click();
  await expect(mobile).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('status')).toHaveText('1 project');
  await expect(page.locator('app-project-card')).toHaveCount(1);
  await page.getByRole('link', { name: 'Read case study' }).click();
  await expect(page).toHaveURL(/\/work\/cloakroom-flutter-mobile$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Cloakroom Flutter Mobile');
});

for (const project of studies) {
  test(`${project.name} presents supplied topics and review gates`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/work/${project.slug}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(project.name);
    await expect(page.getByRole('note', { name: 'Evidence status' })).toContainText(
      'Implementation, individual contribution and publication details remain under review.',
    );
    await expect(page.locator('.topic-grid li')).toHaveCount(project.topics);
    for (const section of [
      'Business problem',
      'My contribution',
      'Technical challenges',
      'Engineering decisions',
      'Architecture overview',
      'Security considerations',
      'Testing approach',
      'Lessons learned',
      'Technology stack',
      'Approved screenshots',
      'Related interactive demonstration',
    ]) {
      await expect(page.getByRole('heading', { name: section })).toBeVisible();
    }
    await expect(page.getByText('No approved screenshots supplied')).toBeVisible();
    await expect(page.getByText('separate portfolio demonstration')).toBeVisible();
    await page.screenshot({
      path: resolve(screenshotDir, `phase-04-${project.slug}-desktop.png`),
      fullPage: project.slug === 'fuel-station-erp',
      animations: 'disabled',
    });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(overflow).toBe(false);
  });
}

test('mobile project page is readable and routes to the lab plan', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/work');
  await expect(page.locator('app-project-card')).toHaveCount(3);
  await page.screenshot({
    path: resolve(screenshotDir, 'phase-04-index-mobile.png'),
    fullPage: true,
    animations: 'disabled',
  });
  await page.getByRole('link', { name: 'Read case study' }).first().click();
  await expect(page).toHaveURL(/\/work\/fuel-station-erp$/);
  await page.screenshot({
    path: resolve(screenshotDir, 'phase-04-fuel-station-erp-mobile.png'),
    fullPage: true,
    animations: 'disabled',
  });
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  );
  expect(overflow).toBe(false);
  await page.getByRole('link', { name: 'Open accounting demo' }).click();
  await expect(page).toHaveURL(/\/lab\/accounting$/);
});

test('tablet index and detail retain a readable layout', async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 1180 });
  await page.goto('/work');
  await expect(page.locator('app-project-card')).toHaveCount(3);
  await page.screenshot({
    path: resolve(screenshotDir, 'phase-04-index-tablet.png'),
    fullPage: true,
    animations: 'disabled',
  });
  const accounting = page.getByRole('button', { name: 'Accounting systems' });
  await accounting.focus();
  await page.keyboard.press('Enter');
  await expect(accounting).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('app-project-card')).toHaveCount(1);
  await page.getByRole('link', { name: 'Read case study' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fuel Station ERP');
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  );
  expect(overflow).toBe(false);
});

test('unknown case study slug has a useful recovery path', async ({ page }) => {
  await page.goto('/work/unknown-project');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'This project page is unavailable.',
  );
  await page.getByRole('link', { name: 'Browse case studies' }).click();
  await expect(page).toHaveURL(/\/work$/);
});
