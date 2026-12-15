import { expect, test } from '@playwright/test';

test('five local review projects support category and ecosystem filtering', async ({ page }) => {
  await page.goto('/work');
  await expect(page.locator('app-project-card')).toHaveCount(5);
  await page.getByRole('button', { name: 'Financial Engineering' }).first().click();
  await expect(page.locator('app-project-card')).toHaveCount(1);
  await expect(page.locator('app-project-card')).toContainText('Nordic Bank API');
  await page.getByRole('button', { name: 'All projects' }).click();
  await page.getByRole('button', { name: 'Fuel Station', exact: true }).click();
  await expect(page.locator('app-project-card')).toHaveCount(2);
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Nordic Bank API case study' })).toBeVisible();
  await page.getByRole('button', { name: 'Mobile Development' }).click();
  await expect(
    page.getByRole('link', { name: 'Fuel Station Mobile App case study' }),
  ).toBeVisible();
});

for (const project of [
  { slug: 'nordic-bank-api', title: 'Nordic Bank API', diagrams: 4 },
  { slug: 'fuel-station-mobile-app', title: 'Fuel Station Mobile App', diagrams: 5 },
]) {
  test(`${project.title} is an interactive noindex local draft`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/projects/${project.slug}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(project.title);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex,follow');
    await expect(page.locator('app-architecture-diagram')).toHaveCount(project.diagrams);
    await page.locator('app-architecture-diagram').first().locator('.diagram__node').nth(1).click();
    await expect(
      page.locator('app-architecture-diagram').first().locator('.diagram__node').nth(1),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
    ).toBe(true);
  });
}
